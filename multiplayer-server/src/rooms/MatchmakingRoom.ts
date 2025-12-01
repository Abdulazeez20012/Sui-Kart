import { Room, Client } from 'colyseus';
import { Schema, type, MapSchema } from '@colyseus/schema';

/**
 * Player schema for matchmaking lobby
 */
class Player extends Schema {
    @type('string') id: string = '';
    @type('string') name: string = '';
    @type('boolean') isReady: boolean = false;
    @type('number') joinedAt: number = 0;
}

/**
 * Matchmaking room state
 */
class MatchmakingState extends Schema {
    @type({ map: Player }) players = new MapSchema<Player>();
    @type('number') maxPlayers: number = 8;
    @type('string') status: string = 'waiting'; // waiting, starting, started
}

/**
 * Matchmaking Room - Lobby for players before race starts
 */
export class MatchmakingRoom extends Room<MatchmakingState> {
    maxClients = 8;
    private startCountdownTimer: any;

    onCreate(options: any) {
        this.setState(new MatchmakingState());
        this.state.maxPlayers = options.maxPlayers || 8;

        console.log(`Matchmaking room created: ${this.roomId}`);

        // Handle player ready state
        this.onMessage('ready', (client, message) => {
            const player = this.state.players.get(client.sessionId);
            if (player) {
                player.isReady = true;
                this.broadcast('playerReady', { playerId: client.sessionId });
                this.checkStartConditions();
            }
        });

        // Handle player unready
        this.onMessage('unready', (client, message) => {
            const player = this.state.players.get(client.sessionId);
            if (player) {
                player.isReady = false;
                this.broadcast('playerUnready', { playerId: client.sessionId });
                if (this.startCountdownTimer) {
                    clearTimeout(this.startCountdownTimer);
                    this.startCountdownTimer = null;
                    this.state.status = 'waiting';
                }
            }
        });
    }

    onJoin(client: Client, options: any) {
        console.log(`Player joined matchmaking: ${client.sessionId}`);

        const player = new Player();
        player.id = client.sessionId;
        player.name = options.playerName || `Player ${this.clients.length}`;
        player.joinedAt = Date.now();
        this.state.players.set(client.sessionId, player);

        this.broadcast('playerJoined', {
            playerId: client.sessionId,
            playerName: player.name,
            playerCount: this.state.players.size,
        });

        this.checkStartConditions();
    }

    onLeave(client: Client, consented: boolean) {
        console.log(`Player left matchmaking: ${client.sessionId}`);

        this.state.players.delete(client.sessionId);
        this.broadcast('playerLeft', {
            playerId: client.sessionId,
            playerCount: this.state.players.size,
        });

        if (this.startCountdownTimer && this.state.players.size < 2) {
            clearTimeout(this.startCountdownTimer);
            this.startCountdownTimer = null;
            this.state.status = 'waiting';
        }
    }

    private checkStartConditions(): void {
        const playerCount = this.state.players.size;
        const allReady = Array.from(this.state.players.values()).every(p => p.isReady);

        // Start if 2+ players and all ready
        if (playerCount >= 2 && allReady && !this.startCountdownTimer) {
            this.state.status = 'starting';
            this.broadcast('raceStarting', { countdown: 5 });

            this.startCountdownTimer = setTimeout(() => {
                this.startRace();
            }, 5000);
        }
    }

    private async startRace(): Promise<void> {
        console.log(`Starting race with ${this.state.players.size} players`);

        this.state.status = 'started';

        // Create race room
        const raceRoom = await this.presence.hget(this.roomId, 'raceRoomId');

        // Notify all players to join race room
        this.broadcast('joinRace', {
            raceRoomId: this.roomId + '_race',
            players: Array.from(this.state.players.values()).map(p => ({
                id: p.id,
                name: p.name,
            })),
        });

        // Close matchmaking room after small delay
        setTimeout(() => {
            this.disconnect();
        }, 2000);
    }

    onDispose() {
        console.log(`Matchmaking room disposed: ${this.roomId}`);
        if (this.startCountdownTimer) {
            clearTimeout(this.startCountdownTimer);
        }
    }
}
