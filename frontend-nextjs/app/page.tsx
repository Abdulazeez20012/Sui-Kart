'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Play, Trophy, ShoppingCart, Users } from 'lucide-react';
import ZkLoginButton from '@/components/zkLogin/ZkLoginButton';

export default function Home() {
    return (
        <main className="min-h-screen">
            {/* Hero Section */}
            <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
                {/* Animated background */}
                <div className="absolute inset-0 bg-gradient-to-br from-dark via-dark-light to-dark">
                    <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
                </div>

                {/* Content */}
                <div className="relative z-10 container mx-auto px-4 py-20">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="text-center max-w-4xl mx-auto"
                    >
                        {/* Logo */}
                        <motion.h1
                            className="text-7xl md:text-9xl font-satoshi font-bold mb-6"
                            animate={{ scale: [1, 1.02, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                        >
                            <span className="gradient-text">SUIKART</span>
                        </motion.h1>

                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3, duration: 0.6 }}
                            className="text-xl md:text-2xl text-light/80 mb-12"
                        >
                            Fast, colorful, 3D multiplayer kart racing powered by Sui blockchain
                        </motion.p>

                        {/* CTA Buttons */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5, duration: 0.6 }}
                            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
                        >
                            <ZkLoginButton />

                            <Link href="/play" className="btn-ghost">
                                <Play className="inline-block mr-2" size={20} />
                                Play Demo
                            </Link>
                        </motion.div>

                        {/* Feature badges */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.7, duration: 0.6 }}
                            className="mt-16 flex flex-wrap gap-4 justify-center"
                        >
                            {['zkLogin', 'On-Chain Assets', 'Anti-Cheat', 'Tournaments'].map((feature) => (
                                <span
                                    key={feature}
                                    className="px-4 py-2 bg-dark-light border border-primary/30 rounded-full text-sm
                           backdrop-blur-sm hover:border-primary transition-colors"
                                >
                                    {feature}
                                </span>
                            ))}
                        </motion.div>
                    </motion.div>
                </div>

                {/* Scroll indicator */}
                <motion.div
                    className="absolute bottom-10 left-1/2 transform -translate-x-1/2"
                    animate={{ y: [0, 10, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                >
                    <div className="w-6 h-10 border-2 border-primary/50 rounded-full p-1">
                        <motion.div
                            className="w-2 h-2 bg-primary rounded-full mx-auto"
                            animate={{ y: [0, 20, 0] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                        />
                    </div>
                </motion.div>
            </section>

            {/* Features Section */}
            <section className="py-20 bg-dark-light/50">
                <div className="container mx-auto px-4">
                    <h2 className="text-4xl md:text-5xl font-satoshi text-center mb-16 gradient-text">
                        Built for the Future
                    </h2>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[
                            {
                                icon: Play,
                                title: 'Fast & Fun',
                                description: 'Real-time multiplayer racing with smooth 60fps gameplay',
                            },
                            {
                                icon: Trophy,
                                title: 'Tournaments',
                                description: 'Compete in hourly tournaments for on-chain rewards',
                            },
                            {
                                icon: ShoppingCart,
                                title: 'Marketplace',
                                description: 'Buy, sell, and trade karts & upgrades with DeepBook',
                            },
                            {
                                icon: Users,
                                title: 'No Friction',
                                description: 'Sign in with Google/Apple, no wallet setup needed',
                            },
                        ].map((feature, index) => (
                            <motion.div
                                key={feature.title}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                viewport={{ once: true }}
                                className="card-hover text-center"
                            >
                                <feature.icon className="w-12 h-12 mx-auto mb-4 text-primary" />
                                <h3 className="text-xl font-satoshi mb-2">{feature.title}</h3>
                                <p className="text-light/70">{feature.description}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20">
                <div className="container mx-auto px-4 text-center">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        className="glassmorphism max-w-2xl mx-auto p-12"
                    >
                        <h2 className="text-4xl font-satoshi mb-6">Ready to Race?</h2>
                        <p className="text-light/80 mb-8">
                            Join thousands of racers competing for glory and rewards on Sui
                        </p>
                        <ZkLoginButton />
                    </motion.div>
                </div>
            </section>
        </main>
    );
}
