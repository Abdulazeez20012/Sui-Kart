'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter } from 'lucide-react';

export default function MarketplacePage() {
    const [listings, setListings] = useState([]);
    const [filter, setFilter] = useState({ type: 'all', rarity: 'all' });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchListings();
    }, [filter]);

    const fetchListings = async () => {
        try {
            const params = new URLSearchParams();
            if (filter.type !== 'all') params.append('type', filter.type);
            if (filter.rarity !== 'all') params.append('rarity', filter.rarity);

            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/marketplace/listings?${params}`
            );

            if (response.ok) {
                const data = await response.json();
                setListings(data.listings);
            }
        } catch (error) {
            console.error('Failed to fetch listings:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen py-12 px-4">
            <div className="container mx-auto max-w-7xl">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-5xl font-satoshi gradient-text">Marketplace</h1>

                    {/* Filters */}
                    <div className="flex gap-4">
                        <select
                            value={filter.type}
                            onChange={(e) => setFilter({ ...filter, type: e.target.value })}
                            className="bg-dark-light border border-light/20 rounded-lg px-4 py-2"
                        >
                            <option value="all">All Types</option>
                            <option value="engine">Engines</option>
                            <option value="boost">Boosts</option>
                            <option value="skin">Skins</option>
                        </select>

                        <select
                            value={filter.rarity}
                            onChange={(e) => setFilter({ ...filter, rarity: e.target.value })}
                            className="bg-dark-light border border-light/20 rounded-lg px-4 py-2"
                        >
                            <option value="all">All Rarities</option>
                            <option value="1">Common</option>
                            <option value="2">Rare</option>
                            <option value="3">Epic</option>
                            <option value="4">Legendary</option>
                        </select>
                    </div>
                </div>

                {/* Listings Grid */}
                {loading ? (
                    <div className="text-center py-20">
                        <div className="text-2xl">Loading marketplace...</div>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {listings.map((listing: any) => (
                            <MarketplaceCard key={listing.id} listing={listing} />
                        ))}
                    </div>
                )}

                {listings.length === 0 && !loading && (
                    <div className="text-center py-20">
                        <div className="text-2xl text-light/50">No listings found</div>
                    </div>
                )}
            </div>
        </main>
    );
}

function MarketplaceCard({ listing }: any) {
    const rarityColors = {
        1: { border: 'border-gray-500', bg: 'from-gray-500/20' },
        2: { border: 'border-blue-500', bg: 'from-blue-500/20' },
        3: { border: 'border-purple-500', bg: 'from-purple-500/20' },
        4: { border: 'border-orange-500', bg: 'from-orange-500/20' },
    };

    const colors = rarityColors[listing.rarity as keyof typeof rarityColors];

    const handlePurchase = async () => {
        const confirmed = confirm(`Purchase ${listing.name} for ${formatSUI(listing.listingPrice)}?`);
        if (!confirmed) return;

        try {
            const token = localStorage.getItem('auth_token');
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/marketplace/purchase`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ itemId: listing.id }),
            });

            if (response.ok) {
                alert('Purchase successful!');
                window.location.reload();
            } else {
                alert('Purchase failed');
            }
        } catch (error) {
            console.error('Purchase error:', error);
            alert('Purchase failed');
        }
    };

    return (
        <motion.div
            whileHover={{ scale: 1.05 }}
            className={`card-hover border-2 ${colors.border}`}
        >
            <div className={`aspect-square bg-gradient-to-br ${colors.bg} to-transparent rounded-lg mb-3 flex items-center justify-center`}>
                <div className="text-6xl">
                    {listing.type === 'engine' && '⚙️'}
                    {listing.type === 'boost' && '⚡'}
                    {listing.type === 'skin' && '🎨'}
                </div>
            </div>

            <h3 className="font-satoshi text-lg mb-1">{listing.name}</h3>
            <div className="text-sm text-light/70 mb-3">by {listing.user.displayName}</div>

            {/* Stats */}
            {(listing.speedBonus > 0 || listing.accelerationBonus > 0 || listing.handlingBonus > 0) && (
                <div className="text-xs mb-3 space-y-1">
                    {listing.speedBonus > 0 && <div>Speed: +{listing.speedBonus}</div>}
                    {listing.accelerationBonus > 0 && <div>Accel: +{listing.accelerationBonus}</div>}
                    {listing.handlingBonus > 0 && <div>Handle: +{listing.handlingBonus}</div>}
                </div>
            )}

            {/* Price */}
            <div className="flex justify-between items-center mt-4 pt-3 border-t border-light/10">
                <div>
                    <div className="text-xs text-light/50">Price</div>
                    <div className="text-lg font-bold text-primary">
                        {formatSUI(listing.listingPrice)} SUI
                    </div>
                </div>
                <button onClick={handlePurchase} className="btn-primary text-sm px-4 py-2">
                    Buy
                </button>
            </div>
        </motion.div>
    );
}

function formatSUI(mist: string): string {
    return (parseInt(mist) / 1_000_000_000).toFixed(2);
}
