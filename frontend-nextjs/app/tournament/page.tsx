'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Users, Clock, Coins } from 'lucide-react';

export default function TournamentPage() {
    const [tournaments, setTournaments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTournaments();
    }, []);

    const fetchTournaments = async () => {
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/tournament`);
            if (response.ok) {
                const data = await response.json();
                setTournaments(data.tournaments);
            }
        } catch (error) {
            console.error('Failed to fetch tournaments:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen py-24 px-4">
            <div className="container mx-auto max-w-7xl">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-12"
                >
                    <h1 className="text-6xl font-satoshi font-bold mb-4">
                        <span className="gradient-text">Tournaments</span>
                    </h1>
                    <p className="text-xl text-light/70">
                        Compete for glory and on-chain rewards
                    </p>
                </motion.div>

                {/* Active Tournaments */}
                <section className="mb-12">
                    <h2 className="text-3xl font-satoshi mb-6">Active Tournaments</h2>

                    {loading ? (
                        <div className="text-center py-12">
                            <div className="text-xl">Loading tournaments...</div>
                        </div>
                    ) : tournaments.length > 0 ? (
                        <div className="grid md:grid-cols-2 gap-6">
                            {tournaments.map((tournament: any) => (
                                <TournamentCard key={tournament.id} tournament={tournament} />
                            ))}
                        </div>
                    ) : (
                        <div className="glassmorphism p-12 text-center">
                            <Trophy className="w-16 h-16 mx-auto mb-4 text-light/30" />
                            <h3 className="text-2xl font-satoshi mb-2">No Active Tournaments</h3>
                            <p className="text-light/70">Check back soon for new tournaments!</p>
                        </div>
                    )}
                </section>

                {/* How It Works */}
                <section className="glassmorphism p-8">
                    <h2 className="text-3xl font-satoshi mb-6">How Tournaments Work</h2>
                    <div className="grid md:grid-cols-4 gap-6">
                        <Step
                            number="1"
                            title="Register"
                            description="Pay entry fee (or join free tournaments)"
                        />
                        <Step
                            number="2"
                            title="Compete"
                            description="Race against other players"
                        />
                        <Step
                            number="3"
                            title="Rank"
                            description="Climb the leaderboard"
                        />
                        <Step
                            number="4"
                            title="Win"
                            description="Top players share prize pool"
                        />
                    </div>
                </section>
            </div>
        </main>
    );
}

function TournamentCard({ tournament }: any) {
    const [isRegistering, setIsRegistering] = useState(false);

    const handleRegister = async () => {
        setIsRegistering(true);
        try {
            const token = localStorage.getItem('auth_token');
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/tournament/${tournament.id}/register`,
                {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    },
                }
            );

            if (response.ok) {
                alert('Successfully registered!');
                window.location.reload();
            } else {
                const data = await response.json();
                alert(data.error || 'Registration failed');
            }
        } catch (error) {
            alert('Registration failed');
        } finally {
            setIsRegistering(false);
        }
    };

    const spotsLeft = tournament.maxParticipants - (tournament._count?.entries || 0);
    const prizePool = formatSUI(tournament.prizePool);
    const entryFee = formatSUI(tournament.entryFee);

    return (
        <motion.div
            whileHover={{ scale: 1.02 }}
            className="card-hover border-2 border-accent"
        >
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-2xl font-satoshi mb-1">{tournament.name}</h3>
                    <div className="flex items-center gap-2 text-sm text-light/70">
                        <Clock size={14} />
                        <span>Starts {new Date(tournament.startTime).toLocaleString()}</span>
                    </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-bold ${tournament.status === 'OPEN' ? 'bg-green-500/20 text-green-400' :
                        tournament.status === 'RUNNING' ? 'bg-blue-500/20 text-blue-400' :
                            'bg-gray-500/20 text-gray-400'
                    }`}>
                    {tournament.status}
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
                <div>
                    <div className="flex items-center gap-1 text-light/50 text-xs mb-1">
                        <Coins size={12} />
                        <span>Prize Pool</span>
                    </div>
                    <div className="text-lg font-bold text-accent">{prizePool} SUI</div>
                </div>
                <div>
                    <div className="flex items-center gap-1 text-light/50 text-xs mb-1">
                        <Users size={12} />
                        <span>Spots Left</span>
                    </div>
                    <div className="text-lg font-bold">{spotsLeft}/{tournament.maxParticipants}</div>
                </div>
                <div>
                    <div className="text-light/50 text-xs mb-1">Entry Fee</div>
                    <div className="text-lg font-bold text-primary">{entryFee} SUI</div>
                </div>
            </div>

            {/* Action Button */}
            {tournament.status === 'OPEN' && (
                <button
                    onClick={handleRegister}
                    disabled={isRegistering || spotsLeft === 0}
                    className="btn-accent w-full disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isRegistering ? 'Registering...' : spotsLeft === 0 ? 'Full' : 'Register Now'}
                </button>
            )}

            {tournament.status === 'RUNNING' && (
                <button className="btn-primary w-full">
                    View Leaderboard
                </button>
            )}
        </motion.div>
    );
}

function Step({ number, title, description }: any) {
    return (
        <div className="text-center">
            <div className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center text-xl font-bold mx-auto mb-3">
                {number}
            </div>
            <h3 className="font-satoshi text-lg mb-2">{title}</h3>
            <p className="text-sm text-light/70">{description}</p>
        </div>
    );
}

function formatSUI(mist: string | bigint): string {
    const mistValue = typeof mist === 'string' ? BigInt(mist) : mist;
    return (Number(mistValue) / 1_000_000_000).toFixed(2);
}
