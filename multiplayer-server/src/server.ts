import { Server } from 'colyseus';
import { createServer } from 'http';
import express from 'express';
import cors from 'cors';
import { monitor } from '@colyseus/monitor';
import dotenv from 'dotenv';

// Rooms
import { MatchmakingRoom } from './rooms/MatchmakingRoom';
import { RaceRoom } from './rooms/RaceRoom';

dotenv.config();

const app = express();
const port = parseInt(process.env.PORT || '2567');

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Create HTTP server
const httpServer = createServer(app);

// Initialize Colyseus
const gameServer = new Server({
    server: httpServer,
    pingInterval: 3000,
    pingMaxRetries: 3,
});

// Register rooms
gameServer.define('matchmaking', MatchmakingRoom);
gameServer.define('race', RaceRoom);

// Monitoring panel (only in development)
if (process.env.NODE_ENV !== 'production') {
    app.use('/colyseus', monitor());
}

// Start server
gameServer.listen(port);

console.log(`🏎️  SuiKart Multiplayer Server running on port ${port}`);
console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
if (process.env.NODE_ENV !== 'production') {
    console.log(`Monitor: http://localhost:${port}/colyseus`);
}

export default gameServer;
