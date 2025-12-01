import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import Navigation from '@/components/Navigation';

const inter = Inter({
    subsets: ['latin'],
    variable: '--font-inter',
});

export const metadata: Metadata = {
    title: 'SuiKart - AAA 3D Kart Racing on Sui',
    description: 'Fast, colorful, 3D multiplayer kart racing with frictionless zkLogin, on-chain assets, and tournaments.',
    keywords: ['sui', 'blockchain', 'game', 'kart racing', 'web3', 'zklogin', 'multiplayer'],
    openGraph: {
        title: 'SuiKart - AAA 3D Kart Racing on Sui',
        description: 'Race, compete, and own your karts on Sui blockchain',
        images: ['/og-image.png'],
    },
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body className={`${inter.variable} font-inter antialiased`}>
                <Providers>
                    <Navigation />
                    {children}
                </Providers>
            </body>
        </html>
    );
}
