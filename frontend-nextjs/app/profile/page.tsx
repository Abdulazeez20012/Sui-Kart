'use client';

import { use, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, TrendingUp, Package } from 'lucide-react';

interface UserProfile {
    id: string;
    displayName: string;
    suiAddress: string;
    suinsName?: string;
    stats: {
        totalRaces: number;
        totalWins: number;
        winRate: string;
    };
    karts: any[];
    items: any[];
}

export default function ProfilePage() {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const token = localStorage.getItem('auth_token');
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/profile`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (response.ok) {
                const data = await response.json();
                setProfile(data);
            }
        } catch (error) {
            console.error('Failed to fetch profile:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-2xl">Loading profile...</div>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-3xl mb-4">Profile not found</h1>
                    <a href="/" className="btn-primary">Go Home</a>
                </div>
            </div>
        );
    }

    return (
        <main className="min-h-screen py-12 px-4">
            <div className="container mx-auto max-w-6xl">
                {/* Profile Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glassmorphism p-8 mb-8"
                >
                    <div className="flex items-center gap-6">
                        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-4xl font-bold">
                            {profile.displayName[0]}
                        </div>
                        <div className="flex-1">
                            <h1 className="text-4xl font-satoshi mb-2">{profile.displayName}</h1>
                            {profile.suinsName && (
                                <p className="text-accent text-xl mb-2">@{profile.suinsName}</p>
                            )}
                            <p className="text-light/70 text-sm font-mono">{profile.suiAddress}</p>
                        </div>
                    </div>
                </motion.div>

                {/* Stats */}
                <div className="grid md:grid-cols-3 gap-6 mb-8">
                    <StatCard
                        icon={<Trophy />}
                        label="Total Wins"
                        value={profile.stats.totalWins.toString()}
                        color="text-accent"
                    />
                    <StatCard
                        icon={<TrendingUp />}
                        label="Win Rate"
                        value={`${profile.stats.winRate}%`}
                        color="text-primary"
                    />
                    <StatCard
                        icon={<Package />}
                        label="Total Races"
                        value={profile.stats.totalRaces.toString()}
                        color="text-light"
                    />
                </div>

                {/* Karts */}
                <section className="mb-8">
                    <h2 className="text-3xl font-satoshi mb-6">My Karts</h2>
                    <div className="grid md:grid-cols-3 gap-6">
                        {profile.karts.map((kart) => (
                            <KartCard key={kart.id} kart={kart} />
                        ))}
                    </div>
                </section>

                {/* Items */}
                <section>
                    <h2 className="text-3xl font-satoshi mb-6">Inventory</h2>
                    <div className="grid md:grid-cols-4 gap-4">
                        {profile.items.map((item) => (
                            <ItemCard key={item.id} item={item} />
                        ))}
                    </div>
                </section>
            </div>
        </main>
    );
}

function StatCard({ icon, label, value, color }: any) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card text-center"
        >
            <div className={`${color} mb-2 flex justify-center`}>{icon}</div>
            <div className="text-3xl font-bold mb-1">{value}</div>
            <div className="text-light/70">{label}</div>
        </motion.div>
    );
}

function KartCard({ kart }: any) {
    const rarityColors = {
        1: 'border-gray-500',
        2: 'border-blue-500',
        3: 'border-purple-500',
        4: 'border-orange-500',
    };

    return (
        <motion.div
            whileHover={{ scale: 1.05 }}
            className={`card-hover border-2 ${rarityColors[kart.rarity as keyof typeof rarityColors]}`}
        >
            <div className="aspect-video bg-dark-lighter rounded-lg mb-3 flex items-center justify-center">
                <div className="text-4xl">🏎️</div>
            </div>
            <h3 className="font-satoshi text-lg mb-2">{kart.name}</h3>
            <div className="grid grid-cols-3 gap-2 text-sm">
                <div>
                    <div className="text-light/50">Speed</div>
                    <div className="font-bold">{kart.speed}</div>
                </div>
                <div>
                    <div className="text-light/50">Accel</div>
                    <div className="font-bold">{kart.acceleration}</div>
                </div>
                <div>
                    <div className="text-light/50">Handle</div>
                    <div className="font-bold">{kart.handling}</div>
                </div>
            </div>
            <div className="mt-3 text-xs text-light/50">Level {kart.level}</div>
        </motion.div>
    );
}

function ItemCard({ item }: any) {
    return (
        <motion.div
            whileHover={{ scale: 1.05 }}
            className="card-hover text-center"
        >
            <div className="text-3xl mb-2">
                {item.type === 'engine' && '⚙️'}
                {item.type === 'boost' && '⚡'}
                {item.type === 'skin' && '🎨'}
            </div>
            <h4 className="font-satoshi text-sm mb-1">{item.name}</h4>
            {item.isListed && (
                <div className="text-xs text-accent">For Sale</div>
            )}
        </motion.div>
    );
}
