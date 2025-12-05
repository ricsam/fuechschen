import { db } from "@/db/db";
import { users, sessions } from "@/db/schema";
import { eq } from "drizzle-orm";

// Hash password using Bun's built-in password hashing
export async function hashPassword(password: string): Promise<string> {
  return await Bun.password.hash(password);
}

// Verify password
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return await Bun.password.verify(password, hash);
}

// Generate session ID
export function generateSessionId(): string {
  return crypto.randomUUID();
}

// Create session (expires in 7 days)
export async function createSession(userId: number): Promise<string> {
  const sessionId = generateSessionId();
  const expiresAt = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7; // 7 days

  await db.insert(sessions).values({
    id: sessionId,
    userId,
    expiresAt,
  });

  return sessionId;
}

// Validate session and return user
export async function validateSession(sessionId: string | null) {
  if (!sessionId) return null;

  const session = await db
    .select()
    .from(sessions)
    .where(eq(sessions.id, sessionId))
    .limit(1);

  if (session.length === 0) return null;

  const now = Math.floor(Date.now() / 1000);
  if (session[0].expiresAt < now) {
    // Session expired, delete it
    await db.delete(sessions).where(eq(sessions.id, sessionId));
    return null;
  }

  // Get user
  const user = await db
    .select()
    .from(users)
    .where(eq(users.id, session[0].userId))
    .limit(1);

  if (user.length === 0) return null;

  return user[0];
}

// Delete session
export async function deleteSession(sessionId: string) {
  await db.delete(sessions).where(eq(sessions.id, sessionId));
}

// Get session from cookie header
export function getSessionFromCookie(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null;
  
  const cookies = cookieHeader.split(';').map(c => c.trim());
  const sessionCookie = cookies.find(c => c.startsWith('session='));
  
  if (!sessionCookie) return null;
  
  return sessionCookie.split('=')[1];
}

// Create session cookie
export function createSessionCookie(sessionId: string): string {
  return `session=${sessionId}; HttpOnly; Path=/; Max-Age=${60 * 60 * 24 * 7}; SameSite=Lax`;
}

// Clear session cookie
export function clearSessionCookie(): string {
  return `session=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax`;
}
