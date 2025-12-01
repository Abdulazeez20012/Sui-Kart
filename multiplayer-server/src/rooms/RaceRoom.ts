import { Room, Client } from 'colyseus';
import { Schema, type, MapSchema, ArraySchema } from '@colyseus/schema';

/**
 * Racer position and state
 */
class RacerState extends Schema {
    @type('string') id: string = '';
    @type('string') name: string = '';
    @type('number') x: number = 0;
    @type('number') y: number = 0;
    @type('number') z: number = 0;
    @type('number') rotationY: number = 0;
    @type('number') speed: number = 0;
    @type('number') lap: number = 1;
    @type('number') checkpoint: number = 0;
    @type('number') position: number = 1;
    @type('boolean') finished: boolean = false;
    @type('number') finishTime: number = 0;
}

/**
 * Race state
 */
class RaceState extends Schema {
    @type({ map: RacerState }) racers = new MapSchema<RacerState>();
    @type('string') status: string = 'countdown'; // countdown, racing, finished
    @type('number') countdown: number = 3;
    @type('number') startTime: number = 0;
    @type('number') totalLaps: number = 3;
}

/**
 * Race Room - Handles live race with authoritative server simulation
 */
export class RaceRoom extends Room<RaceState> {
    maxClients = 8;
    private updateInterval: any;
    private countdownInterval: any;

    onCreate(options: any) {
        this.setState(new RaceState());
        this.state.totalLaps = options.laps || 3;

        console.log(`Race room created: ${this.roomId}`);

        // Handle racer input
        this.onMessage('input', (client, message) => {
            const racer = this.state.racers.get(client.sessionId);
            if (racer && this.state.status === 'racing') {
                this.handleInput(racer, message);
            }
        });

        // Handle checkpoint crossing
        this.onMessage('checkpoint', (client, message) => {
            const racer = this.state.racers.get(client.sessionId);
            if (racer) {
                racer.checkpoint = message.checkpointId;
                if (message.isLapComplete) {
                    racer.lap += 1;
                    if (racer.lap > this.state.totalLaps) {
                        this.handleRacerFinish(racer);
                    }
                }
            }
        });

        // Start countdown
        this.startCountdown();
    }

    onJoin(client: Client, options: any) {
        console.log(`Racer joined: ${client.sessionId}`);

        const racer = new RacerState();
        racer.id = client.sessionId;
        racer.name = options.playerName || `Racer ${this.clients.length}`;

        // Assign starting position
        const startIndex = this.state.racers.size;
        racer.x = -7 + (startIndex % 4) * 5;
        racer.z = 55 - Math.floor(startIndex / 4) * 3;
        racer.y = 1;

        this.state.racers.set(client.sessionId, racer);
    }

    onLeave(client: Client, consented: boolean) {
        console.log(`Racer left: ${client.sessionId}`);
        this.state.racers.delete(client.sessionId);

        if (this.state.racers.size === 0) {
            this.disconnect();
        }
    }

    private startCountdown(): void {
        this.state.countdown = 3;
        this.state.status = 'countdown';

        this.countdownInterval = setInterval(() => {
            this.state.countdown -= 1;

            if (this.state.countdown <= 0) {
                clearInterval(this.countdownInterval);
                this.startRace();
            }
        }, 1000);
    }

    private startRace(): void {
        this.state.status = 'racing';
        this.state.startTime = Date.now();
        this.broadcast('raceStart', { startTime: this.state.startTime });

        // Start server update loop
        this.updateInterval = setInterval(() => {
            this.updatePositions();
        }, 100); // 10 updates per second
    }

    private handleInput(racer: RacerState, input: any): void {
        // Server-authoritative: validate and apply input
        // This is simplified - in production, validate against physics constraints

        if (input.position) {
            racer.x = input.position.x;
            racer.y = input.position.y;
            racer.z = input.position.z;
        }

        if (input.rotation !== undefined) {
            racer.rotationY = input.rotation;
        }

        if (input.speed !== undefined) {
            // Validate speed (anti-cheat)
            const maxSpeed = 40; // Max possible speed
            r.speed = Math.min(Math.max(input.speed, 0), maxSpeed);
        }
    }

    private updatePositions(): void {
        // Calculate race positions based on lap and checkpoint progress
        const racers = Array.from(this.state.racers.values())
            .filter(r => !r.finished)
            .sort((a, b) => {
                if (a.lap !== b.lap) return b.lap - a.lap;
                return b.checkpoint - a.checkpoint;
            });

        racers.forEach((racer, index) => {
            racer.position = index + 1;
        });
    }

    private handleRacerFinish(racer: RacerState): void {
        if (racer.finished) return;

        racer.finished = true;
        racer.finishTime = Date.now() - this.state.startTime;

        this.broadcast('racerFinished', {
            racerId: racer.id,
            racerName: racer.name,
            finishTime: racer.finishTime,
            position: racer.position,
        });

        // Check if all racers finished
        const allFinished = Array.from(this.state.racers.values())
            .every(r => r.finished);

        if (allFinished) {
            this.endRace();
        }
    }

    private endRace(): void {
        this.state.status = 'finished';
        clearInterval(this.updateInterval);

        const results = Array.from(this.state.racers.values())
            .sort((a, b) => a.position - b.position)
            .map(r => ({
                id: r.id,
                name: r.name,
                position: r.position,
                finishTime: r.finishTime,
            }));

        this.broadcast('raceEnd', { results });

        // Disconnect after 10 seconds
        setTimeout(() => {
            this.disconnect();
        }, 10000);
    }

    onDispose() {
        console.log(`Race room disposed: ${this.roomId}`);
        if (this.updateInterval) clearInterval(this.updateInterval);
        if (this.countdownInterval) clearInterval(this.countdownInterval);
    }
}
