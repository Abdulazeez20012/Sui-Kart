'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, Users, Clock } from 'lucide-react';

export default function PlayPage() {
    const [isInLobby, setIsInLobby] = useState(false);
    const [lobbyPlayers, setLobbyPlayers] = useState<any[]>([]);
    const [isReady, setIsReady] = useState(false);

    const joinLobby = async () => {
        // In production, this would connect to Colyseus matchmaking room
        setIsInLobby(true);

        // Mock: simulate other players joining
        setTimeout(() => {
            setLobbyPlayers([
                { id: '1', name: 'You', isReady: false },
                { id: '2', name: 'Player 2', isReady: false },
            ]);
        }, 500);
    };

    const toggleReady = () => {
        setIsReady(!isReady);
        // Send ready state to server
        console.log('Ready state:', !isReady);
    };

    const startSoloRace = () => {
        // Open game client in new tab or iframe
        window.open('http://localhost:8080', '_blank');
    };

    if (isInLobby) {
        return (
            <main className="min-h-screen py-24 px-4">
                <div className="container mx-auto max-w-4xl">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glassmorphism p-8"
                    >
                        <div className="flex justify-between items-center mb-8">
                            <h1 className="text-4xl font-satoshi gradient-text">Race Lobby</h1>
                            <button
                                onClick={() => setIsInLobby(false)}
                                className="btn-ghost text-sm"
                            >
                                Leave Lobby
                            </button>
                        </div>

                        {/* Players List */}
                        <div className="space-y-3 mb-8">
                            {lobbyPlayers.map((player) => (
                                <div
                                    key={player.id}
                                    className="flex items-center justify-between p-4 bg-dark-light rounded-lg"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                                            {player.name[0]}
                                        </div>
                                        <span className="font-satoshi">{player.name}</span>
                                    </div>
                                    <div>
                                        {player.id === '1' ? (
                                            <button
                                                onClick={toggleReady}
                                                className={`px-4 py-2 rounded-lg font-bold transition-all ${isReady
                                                        ? 'bg-green-500 text-white'
                                                        : 'bg-dark-lighter text-light hover:bg-dark'
                                                    }`}
                                            >
                                                {isReady ? '✓ Ready' : 'Ready Up'}
                                            </button>
                                        ) : (
                                            <span className={`px-4 py-2 rounded-lg ${player.isReady ? 'text-green-400' : 'text-light/50'
                                                }`}>
                                                {player.isReady ? '✓ Ready' : 'Waiting...'}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Lobby Info */}
                        <div className="grid grid-cols-2 gap-4 p-4 bg-dark-lighter rounded-lg">
                            <div className="flex items-center gap-2">
                                <Users className="text-primary" size={20} />
                                <div>
                                    <div className="text-xs text-light/50">Players</div>
                                    <div className="font-bold">{lobbyPlayers.length}/8</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Clock className="text-accent" size={20} />
                                <div>
                                    <div className="text-xs text-light/50">Waiting for</div>
                                    <div className="font-bold">All Ready</div>
                                </div>
                            </div>
                        </div>

                        {/* Instructions */}
                        <div className="mt-6 p-4 bg-primary/10 border border-primary/30 rounded-lg">
                            <p className="text-sm text-light/70">
                                💡 <strong>Note:</strong> Multiplayer integration in progress.
                                Click "Ready Up" and the race will start when all players are ready.
                            </p>
                        </div>
                    </motion.div>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen py-24 px-4">
            <div className="container mx-auto max-w-6xl">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-12"
                >
                    <h1 className="text-6xl font-satoshi font-bold mb-4">
                        <span className="gradient-text">Ready to Race?</span>
                    </h1>
                    <p className="text-xl text-light/70">
                        Choose your game mode and hit the track
                    </p>
                </motion.div>

                {/* Game Modes */}
                <div className="grid md:grid-cols-2 gap-6 mb-12">
                    {/* Solo Practice */}
                    <motion.div
                        whileHover={{ scale: 1.05 }}
                        className="card-hover border-2 border-primary cursor-pointer"
                        onClick={startSoloRace}
                    >
                        <div className="text-center">
                            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-primary/20 flex items-center justify-center">
                                <Play className="text-primary" size={40} />
                            </div>
                            <h2 className="text-3xl font-satoshi mb-2">Solo Practice</h2>
                            <p className="text-light/70 mb-4">
                                Race alone and improve your skills
                            </p>
                            <div className="text-sm text-light/50">
                                • No entry fee<br />
                                • Practice track<br />
                                • Improve lap times
                            </div>
                            <button className="btn-primary mt-6 w-full">
                                Start Practice
                            </button>
                        </div>
                    </motion.div>

                    {/* Multiplayer */}
                    <motion.div
                        whileHover={{ scale: 1.05 }}
                        className="card-hover border-2 border-accent cursor-pointer"
                        onClick={joinLobby}
                    >
                        <div className="text-center">
                            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-accent/20 flex items-center justify-center">
                                <Users className="text-accent" size={40} />
                            </div>
                            <h2 className="text-3xl font-satoshi mb-2">Multiplayer</h2>
                            <p className="text-light/70 mb-4">
                                Race against other players
                            </p>
                            <div className="text-sm text-light/50">
                                • 2-8 players<br />
                                • Matchmaking lobby<br />
                                • On-chain race proofs
                            </div>
                            <button className="btn-accent mt-6 w-full">
                                Find Match
                            </button>
                        </div>
                    </motion.div>
                </div>

                {/* Game Preview */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="glassmorphism p-8"
                >
                    <h2 className="text-3xl font-satoshi mb-4">Controls</h2>
                    <div className="grid md:grid-cols-2 gap-8">
                        <div>
                            <h3 className="text-xl font-satoshi mb-3 text-primary">Keyboard</h3>
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between p-2 bg-dark-light rounded">
                                    <span>W / ↑</span>
                                    <span className="text-light/70">Accelerate</span>
                                </div>
                                <div className="flex justify-between p-2 bg-dark-light rounded">
                                    <span>S / ↓</span>
                                    <span className="text-light/70">Brake / Reverse</span>
                                </div>
                                <div className="flex justify-between p-2 bg-dark-light rounded">
                                    <span>A / ←</span>
                                    <span className="text-light/70">Turn Left</span>
                                </div>
                                <div className="flex justify-between p-2 bg-dark-light rounded">
                                    <span>D / →</span>
                                    <span className="text-light/70">Turn Right</span>
                                </div>
                                <div className="flex justify-between p-2 bg-dark-light rounded">
                                    <span>Space</span>
                                    <span className="text-light/70">Nitro Boost</span>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-xl font-satoshi mb-3 text-accent">Tips</h3>
                            <ul className="space-y-2 text-sm text-light/70">
                                <li>• Use boost wisely - it has limited duration</li>
                                <li>• Drift around corners for better control</li>
                                <li>• Watch your position on the mini-map</li>
                                <li>• Complete 3 laps to finish the race</li>
                                <li>• Server validates positions (anti-cheat)</li>
                            </ul>
                        </div>
                    </div>
                </motion.div>
            </div>
        </main>
    );
}
