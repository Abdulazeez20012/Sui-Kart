'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, User, ShoppingCart, Trophy, Gamepad2, LogOut } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Navigation() {
    const pathname = usePathname();

    const isLoggedIn = typeof window !== 'undefined' && localStorage.getItem('auth_token');

    const handleLogout = () => {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
        window.location.href = '/';
    };

    const navItems = [
        { href: '/', label: 'Home', icon: Home },
        { href: '/play', label: 'Play', icon: Gamepad2 },
        { href: '/tournament', label: 'Tournaments', icon: Trophy },
        { href: '/marketplace', label: 'Marketplace', icon: ShoppingCart },
        { href: '/profile', label: 'Profile', icon: User, requiresAuth: true },
    ];

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 glassmorphism border-b border-light/10">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2">
                        <div className="text-2xl">🏎️</div>
                        <span className="text-2xl font-satoshi font-bold gradient-text">
                            SUIKART
                        </span>
                    </Link>

                    {/* Nav Items */}
                    <div className="hidden md:flex items-center gap-6">
                        {navItems.map((item) => {
                            if (item.requiresAuth && !isLoggedIn) return null;

                            const isActive = pathname === item.href;
                            const Icon = item.icon;

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${isActive
                                            ? 'bg-primary text-white'
                                            : 'text-light/70 hover:text-light hover:bg-dark-light'
                                        }`}
                                >
                                    <Icon size={18} />
                                    <span>{item.label}</span>
                                </Link>
                            );
                        })}

                        {isLoggedIn && (
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 px-3 py-2 text-light/70 hover:text-light hover:bg-dark-light rounded-lg transition-all"
                            >
                                <LogOut size={18} />
                                <span>Logout</span>
                            </button>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <button className="md:hidden p-2">
                        <div className="w-6 h-0.5 bg-light mb-1"></div>
                        <div className="w-6 h-0.5 bg-light mb-1"></div>
                        <div className="w-6 h-0.5 bg-light"></div>
                    </button>
                </div>
            </div>
        </nav>
    );
}
