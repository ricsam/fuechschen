import { serve } from "bun";
import index from "./index.html";
import { db } from "@/db/db";
import { users, games } from "@/db/schema";
import { eq } from "drizzle-orm";
import {
  hashPassword,
  verifyPassword,
  createSession,
  validateSession,
  deleteSession,
  getSessionFromCookie,
  createSessionCookie,
  clearSessionCookie,
} from "@/lib/auth";
import { generateHunterStep, getMultiplier } from "@/lib/game-math";

const server = serve({
  routes: {
    // Auth Routes
    "/api/auth/register": {
      async POST(req) {
        try {
          const body = await req.json();
          const { username, password } = body;

          if (!username || !password) {
            return Response.json({ error: "Username and password required" }, { status: 400 });
          }

          if (password.length < 6) {
            return Response.json({ error: "Password must be at least 6 characters" }, { status: 400 });
          }

          // Check if user already exists
          const existingUser = await db.select().from(users).where(eq(users.username, username)).limit(1);
          if (existingUser.length > 0) {
            return Response.json({ error: "Username already taken" }, { status: 400 });
          }

          // Create user
          const passwordHash = await hashPassword(password);
          const result = await db.insert(users).values({
            username,
            passwordHash,
            balance: 100, // Starting tokens
          }).returning();

          const user = result[0];

          // Create session
          const sessionId = await createSession(user.id);

          return Response.json(
            { 
              user: { 
                id: user.id, 
                username: user.username, 
                balance: user.balance,
                gloves: user.gloves,
                cap: user.cap,
                shirt: user.shirt,
              } 
            },
            { 
              status: 201,
              headers: { "Set-Cookie": createSessionCookie(sessionId) }
            }
          );
        } catch (error) {
          console.error("Register error:", error);
          return Response.json({ error: "Registration failed" }, { status: 500 });
        }
      },
    },

    "/api/auth/login": {
      async POST(req) {
        try {
          const body = await req.json();
          const { username, password } = body;

          if (!username || !password) {
            return Response.json({ error: "Username and password required" }, { status: 400 });
          }

          // Find user
          const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
          if (result.length === 0) {
            return Response.json({ error: "Invalid credentials" }, { status: 401 });
          }

          const user = result[0];

          // Verify password
          const valid = await verifyPassword(password, user.passwordHash);
          if (!valid) {
            return Response.json({ error: "Invalid credentials" }, { status: 401 });
          }

          // Create session
          const sessionId = await createSession(user.id);

          return Response.json(
            { 
              user: { 
                id: user.id, 
                username: user.username, 
                balance: user.balance,
                gloves: user.gloves,
                cap: user.cap,
                shirt: user.shirt,
              } 
            },
            { 
              headers: { "Set-Cookie": createSessionCookie(sessionId) }
            }
          );
        } catch (error) {
          console.error("Login error:", error);
          return Response.json({ error: "Login failed" }, { status: 500 });
        }
      },
    },

    "/api/auth/logout": {
      async POST(req) {
        const sessionId = getSessionFromCookie(req.headers.get("Cookie"));
        if (sessionId) {
          await deleteSession(sessionId);
        }
        return Response.json(
          { success: true },
          { headers: { "Set-Cookie": clearSessionCookie() } }
        );
      },
    },

    "/api/auth/me": {
      async GET(req) {
        const sessionId = getSessionFromCookie(req.headers.get("Cookie"));
        const user = await validateSession(sessionId);

        if (!user) {
          return Response.json({ error: "Not authenticated" }, { status: 401 });
        }

        return Response.json({
          user: {
            id: user.id,
            username: user.username,
            balance: user.balance,
            gloves: user.gloves,
            cap: user.cap,
            shirt: user.shirt,
          },
        });
      },
    },

    // Game Routes
    "/api/game/start": {
      async POST(req) {
        try {
          const sessionId = getSessionFromCookie(req.headers.get("Cookie"));
          const user = await validateSession(sessionId);

          if (!user) {
            return Response.json({ error: "Not authenticated" }, { status: 401 });
          }

          const body = await req.json();
          const { betAmount } = body;

          if (!betAmount || betAmount <= 0) {
            return Response.json({ error: "Invalid bet amount" }, { status: 400 });
          }

          if (user.balance < betAmount) {
            return Response.json({ error: "Insufficient balance" }, { status: 400 });
          }

          // Deduct bet from balance
          await db.update(users)
            .set({ balance: user.balance - betAmount })
            .where(eq(users.id, user.id));

          // Generate hunter step (server-side for fairness)
          const hunterStep = generateHunterStep();

          // Create game record
          const result = await db.insert(games).values({
            userId: user.id,
            betAmount,
            hunterStep,
            won: 0,
            payout: 0,
          }).returning();

          const game = result[0];

          return Response.json({
            gameId: game.id,
            betAmount,
            newBalance: user.balance - betAmount,
          });
        } catch (error) {
          console.error("Game start error:", error);
          return Response.json({ error: "Failed to start game" }, { status: 500 });
        }
      },
    },

    "/api/game/cashout": {
      async POST(req) {
        try {
          const sessionId = getSessionFromCookie(req.headers.get("Cookie"));
          const user = await validateSession(sessionId);

          if (!user) {
            return Response.json({ error: "Not authenticated" }, { status: 401 });
          }

          const body = await req.json();
          const { gameId, step } = body;

          if (!gameId || step === undefined) {
            return Response.json({ error: "Invalid request" }, { status: 400 });
          }

          // Get game
          const gameResult = await db.select().from(games).where(eq(games.id, gameId)).limit(1);
          if (gameResult.length === 0) {
            return Response.json({ error: "Game not found" }, { status: 404 });
          }

          const game = gameResult[0];

          // Verify game belongs to user
          if (game.userId !== user.id) {
            return Response.json({ error: "Unauthorized" }, { status: 403 });
          }

          // Check if already completed
          if (game.exitStep !== null) {
            return Response.json({ error: "Game already completed" }, { status: 400 });
          }

          // Check if hunter caught the fox
          const caught = step >= game.hunterStep;
          const won = !caught;
          const multiplier = won ? getMultiplier(step) : 0;
          const payout = won ? Math.floor(game.betAmount * multiplier) : 0;

          // Update game
          await db.update(games)
            .set({
              exitStep: step,
              won: won ? 1 : 0,
              multiplier,
              payout,
            })
            .where(eq(games.id, gameId));

          // Update user balance
          if (payout > 0) {
            await db.update(users)
              .set({ balance: user.balance + payout })
              .where(eq(users.id, user.id));
          }

          return Response.json({
            won,
            multiplier,
            payout,
            hunterStep: game.hunterStep,
            newBalance: user.balance + payout,
          });
        } catch (error) {
          console.error("Cashout error:", error);
          return Response.json({ error: "Cashout failed" }, { status: 500 });
        }
      },
    },

    "/api/game/result/:id": {
      async GET(req) {
        try {
          const sessionId = getSessionFromCookie(req.headers.get("Cookie"));
          const user = await validateSession(sessionId);

          if (!user) {
            return Response.json({ error: "Not authenticated" }, { status: 401 });
          }

          const gameId = parseInt(req.params.id);
          const gameResult = await db.select().from(games).where(eq(games.id, gameId)).limit(1);

          if (gameResult.length === 0) {
            return Response.json({ error: "Game not found" }, { status: 404 });
          }

          const game = gameResult[0];

          if (game.userId !== user.id) {
            return Response.json({ error: "Unauthorized" }, { status: 403 });
          }

          return Response.json({
            gameId: game.id,
            betAmount: game.betAmount,
            hunterStep: game.hunterStep,
            exitStep: game.exitStep,
            won: game.won === 1,
            multiplier: game.multiplier,
            payout: game.payout,
          });
        } catch (error) {
          console.error("Get result error:", error);
          return Response.json({ error: "Failed to get result" }, { status: 500 });
        }
      },
    },

    "/api/profile/update": {
      async POST(req) {
        try {
          const sessionId = getSessionFromCookie(req.headers.get("Cookie"));
          const user = await validateSession(sessionId);

          if (!user) {
            return Response.json({ error: "Not authenticated" }, { status: 401 });
          }

          const body = await req.json();
          const { gloves, cap, shirt } = body;

          const updates: any = {};
          if (gloves) updates.gloves = gloves;
          if (cap) updates.cap = cap;
          if (shirt) updates.shirt = shirt;

          if (Object.keys(updates).length > 0) {
            await db.update(users)
              .set(updates)
              .where(eq(users.id, user.id));
          }

          return Response.json({ success: true, updates });
        } catch (error) {
          console.error("Profile update error:", error);
          return Response.json({ error: "Update failed" }, { status: 500 });
        }
      },
    },

    // Serve index.html for all unmatched routes
    "/*": index,
  },

  development: process.env.NODE_ENV !== "production" && {
    // Enable browser hot reloading in development
    hmr: true,

    // Echo console logs from the browser to the server
    console: true,
  },
});

console.log(`🦊 Fox Den server running at ${server.url}`);
