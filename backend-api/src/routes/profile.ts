import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { auth } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

/**
 * Get user profile
 */
router.get('/', auth, async (req: Request, res: Response) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: (req as any).userId },
            include: {
                karts: true,
                items: true,
                _count: {
                    select: {
                        raceResults: true,
                        tournamentEntries: true,
                    },
                },
            },
        });

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({
            id: user.id,
            suiAddress: user.suiAddress,
            suinsName: user.suinsName,
            displayName: user.displayName,
            avatarUrl: user.avatarUrl,
            stats: {
                totalRaces: user.totalRaces,
                totalWins: user.totalWins,
                winRate: user.totalRaces > 0 ? (user.totalWins / user.totalRaces * 100).toFixed(1) : '0.0',
                totalDistance: user.totalDistance.toString(),
                tournamentsEntered: user._count.tournamentEntries,
            },
            karts: user.karts,
            items: user.items,
        });
    } catch (error) {
        console.error('Profile fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch profile' });
    }
});

/**
 * Update profile
 */
router.patch('/', auth, async (req: Request, res: Response) => {
    try {
        const { displayName, avatarUrl } = req.body;

        const user = await prisma.user.update({
            where: { id: (req as any).userId },
            data: {
                ...(displayName && { displayName }),
                ...(avatarUrl && { avatarUrl }),
            },
        });

        res.json({ success: true, user });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update profile' });
    }
});

/**
 * Get user inventory
 */
router.get('/inventory', auth, async (req: Request, res: Response) => {
    try {
        const karts = await prisma.kart.findMany({
            where: { userId: (req as any).userId },
            orderBy: { createdAt: 'desc' },
        });

        const items = await prisma.item.findMany({
            where: { userId: (req as any).userId },
            orderBy: { createdAt: 'desc' },
        });

        res.json({ karts, items });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch inventory' });
    }
});

/**
 * Get race history
 */
router.get('/races', auth, async (req: Request, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;
        const skip = (page - 1) * limit;

        const races = await prisma.raceResult.findMany({
            where: { userId: (req as any).userId },
            orderBy: { createdAt: 'desc' },
            take: limit,
            skip,
        });

        const total = await prisma.raceResult.count({
            where: { userId: (req as any).userId },
        });

        res.json({
            races,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch race history' });
    }
});

export default router;
