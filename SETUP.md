# 🦊 Fox Den Setup Guide

## Quick Start

1. **Install dependencies**
```bash
bun install
```

2. **Initialize the database**
```bash
bun run db:push
```
When prompted, select `+ games` (create table option).

3. **Start the development server**
```bash
bun dev
```

4. **Open your browser**
Navigate to `http://localhost:3000`

5. **Create an account**
- Click "Register" 
- Create a username and password
- You'll automatically get 100 free fox tokens!

6. **Play the game**
- Place a bet
- Watch your fox run through the forest
- Look for glowing dens (orange circles)
- Press SPACE when near a den to cash out safely!
- Avoid hunters, eagles, and fur collectors

## Game Controls

- **SPACE** - Cash out when near a fox den
- **Click "CASH OUT NOW"** button - Alternative way to cash out

## Customization

Visit the Profile page (click "Customize Fox" in the game) to change:
- Cap color
- Shirt color  
- Glove color

## Database Management

View your database in Drizzle Studio:
```bash
bun run db:studio
```

This will open a web interface where you can see all users, games, and sessions.

## Troubleshooting

**Database doesn't exist:**
```bash
mkdir -p database
bun run db:push
```

**Port already in use:**
The default port is 3000. If it's in use, Bun will show you the actual port in the console output.

**Dependencies missing:**
```bash
rm -rf node_modules bun.lock
bun install
```

## Architecture

- **Frontend**: React with Three.js for 3D graphics
- **Backend**: Bun server with built-in routing
- **Database**: SQLite with Drizzle ORM
- **Auth**: Session-based with HTTP-only cookies
- **Game Math**: Provably fair with server-side generation

## Development Tips

- HMR (Hot Module Reload) is enabled - changes will reload automatically
- Browser console logs are echoed to the server terminal
- The game uses geometric distribution for fair random outcomes
- House edge: ~1.06% at step 1, increases with longer play

Enjoy the game! 🦊🌲
