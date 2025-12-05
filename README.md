# 🦊 Fox Den - 3D Survival Game

A fox-themed browser game where players navigate through a dangerous forest, collecting rewards while avoiding hunters, eagles, and fur collectors. Built with React, Three.js, and Bun.

## 🎮 Game Concept

**Fox Den** is a provably fair game of chance inspired by crash games. Players control a fox running through a forest where:

- **Every step increases your multiplier** (2% per step using exponential growth)
- **Find glowing fox dens to cash out safely** before being caught
- **Avoid enemies**: Hunters, eagles, and fur collectors chase you
- **Risk vs Reward**: The longer you stay, the more you can win - but the higher the risk of losing everything

The game uses a **geometric distribution** for hunter appearances with a built-in house edge, making it mathematically fair but slightly favoring the house (like traditional casino games).

## 🚀 Features

- **Authentication System**: Session-based auth with secure password hashing
- **Token Economy**: Players start with 100 tokens, can bet and win more
- **3D Game Engine**: Full Three.js implementation with:
  - Procedural fox character with customizable clothes
  - Infinite scrolling forest environment
  - Dynamic enemies (hunters, eagles, fur collectors)
  - Third-person camera following the fox
- **Fox Customization**: Change caps, shirts, and gloves
- **Provably Fair Math**: Server-side hunter generation prevents cheating

## 🛠️ Tech Stack

- **Runtime**: Bun
- **Frontend**: React 19, TypeScript
- **3D Graphics**: Three.js
- **Styling**: Tailwind CSS, shadcn/ui
- **Database**: SQLite with Drizzle ORM
- **Server**: Bun.serve with built-in routing

## 📦 Installation

```bash
bun install
```

## 🗄️ Database Setup

Push the schema to create tables:

```bash
bun run db:push
```

Optionally, open Drizzle Studio to view the database:

```bash
bun run db:studio
```

## 🏃 Running the Game

Development mode (with hot reload):

```bash
bun dev
```

Production mode:

```bash
bun start
```

The game will be available at `http://localhost:3000`

## 🎯 How to Play

1. **Register** an account to get 100 free tokens
2. **Login** and place a bet
3. **Watch your fox run** through the forest automatically
4. **Find glowing dens** and press SPACE to cash out safely
5. **Avoid enemies** or lose everything!

## 📊 Game Math

The game uses these constants:
- **Growth Factor (g)**: 1.02 (2% increase per step)
- **Hunter Probability (p)**: 0.03 (3% chance per step)
- **Expected Return**: g(1-p) = 0.9894 < 1 (negative expected value)

This creates a house edge that increases the longer you play, while still giving exciting potential for big wins on lucky runs.

## 🎨 Customization

Visit the Profile page to customize:
- **Caps**: Red, Blue, Green, Yellow, Black, White
- **Shirts**: Royal Blue, Red, Green, Yellow, Purple
- **Gloves**: White, Red, Blue, Black, Yellow

## 📁 Project Structure

```
src/
├── index.ts              # Bun server with API routes
├── frontend.tsx          # React router and auth
├── pages/
│   ├── Landing.tsx       # Login/register page
│   ├── Game.tsx          # Game lobby
│   └── Profile.tsx       # Fox customization
├── components/
│   ├── auth/             # Login/register forms
│   ├── game/             # Three.js game components
│   └── ui/               # shadcn components
├── db/
│   ├── schema.ts         # Database tables
│   └── db.ts             # Drizzle client
└── lib/
    ├── auth.ts           # Authentication helpers
    └── game-math.ts      # Game probability functions
```

## 🔒 Security

- Passwords hashed with Bun's built-in password hasher
- Session-based authentication with HTTP-only cookies
- Server-side hunter generation prevents client manipulation
- Game results verified on server before payouts

## 🎲 Game API

- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user
- `POST /api/game/start` - Start new game
- `POST /api/game/cashout` - Cash out current game
- `GET /api/game/result/:id` - Get game result
- `POST /api/profile/update` - Update fox customization

## 📝 License

This project is built with [Bun](https://bun.com), an all-in-one JavaScript runtime.
