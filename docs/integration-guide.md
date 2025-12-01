# SuiKart - Integration Guide

## Connecting Frontend with Game Client

This guide shows how to integrate the Babylon.js game client into the Next.js frontend.

### Option 1: Iframe Integration (Quick)

Add to `/app/play/page.tsx`:

```tsx
<iframe 
  src="http://localhost:8080"
  className="w-full h-screen border-0"
  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
/>
```

### Option 2: Module Integration (Recommended)

1. **Build game client as library**:

```bash
cd game-client
npm run build
# Outputs to dist/game.bundle.js
```

2. **Copy bundle to Next.js public folder**:

```bash
cp game-client/dist/game.bundle.js frontend-nextjs/public/game.bundle.js
```

3. **Create game component**:

```tsx
// frontend-nextjs/components/GameEmbed.tsx
'use client';

import { useEffect, useRef } from 'react';

export default function GameEmbed() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Load game script
    const script = document.createElement('script');
    script.src = '/game.bundle.js';
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  return (
    <div className="relative w-full h-screen bg-dark">
      <canvas ref={canvasRef} id="gameCanvas" className="w-full h-full" />
    </div>
  );
}
```

4. **Use in Play page**:

```tsx
import GameEmbed from '@/components/GameEmbed';

export default function PlayPage() {
  return (
    <main>
      <GameEmbed />
    </main>
  );
}
```

---

## Connecting Frontend with Multiplayer Server

### Install Colyseus Client

```bash
cd frontend-nextjs
npm install colyseus.js
```

### Create Multiplayer Hook

```tsx
// hooks/useMultiplayer.ts
import { Client, Room } from 'colyseus.js';
import { useState, useEffect } from 'react';

export function useMultiplayer() {
  const [client] = useState(() => new Client(process.env.NEXT_PUBLIC_MULTIPLAYER_URL));
  const [room, setRoom] = useState<Room | null>(null);

  const joinMatchmaking = async () => {
    try {
      const room = await client.joinOrCreate('matchmaking', {
        playerName: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')!).displayName : 'Guest',
      });
      
      setRoom(room);

      room.onMessage('joinRace', (data) => {
        console.log('Race starting!', data);
        // Transition to race room
      });

      return room;
    } catch (error) {
      console.error('Failed to join matchmaking:', error);
    }
  };

  const sendReady = () => {
    room?.send('ready');
  };

  const leaveRoom = () => {
    room?.leave();
    setRoom(null);
  };

  return { joinMatchmaking, sendReady, leaveRoom, room };
}
```

### Use in Lobby

```tsx
// app/play/page.tsx
import { useMultiplayer } from '@/hooks/useMultiplayer';

export default function PlayPage() {
  const { joinMatchmaking, sendReady, room } = useMultiplayer();

  return (
    <button onClick={joinMatchmaking}>
      Find Match
    </button>
  );
}
```

---

## Syncing Game Client with Multiplayer

### Send Player Position to Server

In `game-client/src/main.ts`:

```typescript
import { Client } from 'colyseus.js';

const client = new Client('ws://localhost:2567');
let raceRoom: Room | null = null;

// After joining race
async function joinRace(raceRoomId: string) {
  raceRoom = await client.joinById(raceRoomId);
  
  // Listen for other players
  raceRoom.state.racers.onAdd = (racer, sessionId) => {
    console.log('Player joined:', sessionId);
    // Create ghost kart for this player
  };
}

// In game loop
function updateMultiplayer() {
  if (raceRoom && kartController) {
    const position = kartController.getPosition();
    const rotation = kartController.getRotation();
    const speed = kartController.getSpeed();
    
    raceRoom.send('input', {
      position: { x: position.x, y: position.y, z: position.z },
      rotation: rotation.y,
      speed,
    });
  }
}

// Call every frame
scene.registerBeforeRender(() => {
  updateMultiplayer();
});
```

---

## Environment Variables

### Frontend (.env.local)

```bash
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_MULTIPLAYER_URL=ws://localhost:2567
NEXT_PUBLIC_GAME_CLIENT_URL=http://localhost:8080
```

### Game Client

Add to `game-client/.env`:

```bash
MULTIPLAYER_URL=ws://localhost:2567
API_URL=http://localhost:4000
```

---

## Testing Integration

### 1. Start All Services

```bash
# Terminal 1: Databases
docker-compose up -d

# Terminal 2: Backend
cd backend-api && npm run dev

# Terminal 3: Multiplayer
cd multiplayer-server && npm run dev

# Terminal 4: Game Client
cd game-client && npm run dev

# Terminal 5: Frontend
cd frontend-nextjs && npm run dev
```

### 2. Test Flow

1. Open http://localhost:3000
2. Click "Sign in with Google" (mock)
3. Go to "Play" → "Find Match"
4. Open another browser tab and repeat
5. Both players ready up → Race starts
6. Game client loads from http://localhost:8080

---

## Production Build

### Build All Components

```bash
# Root directory
npm run build

# Or individually
cd frontend-nextjs && npm run build
cd game-client && npm run build
cd backend-api && npm run build
cd multiplayer-server && npm run build
```

### Deploy

- **Frontend**: Vercel (Next.js)
- **Game Client**: CDN or Vercel static
- **Backend**: Cloud Run, Railway, or DigitalOcean
- **Multiplayer**: Cloud Run or dedicated game server

---

## Next Steps

1. ✅ Test solo practice mode (game client standalone)
2. ✅ Test lobby UI (frontend matchmaking)
3. ⏳ Connect game client to Colyseus
4. ⏳ Implement ghost karts for other players
5. ⏳ Add race results → backend API → Seal proof

See `/docs/IMPLEMENTATION_STATUS.md` for complete checklist!
