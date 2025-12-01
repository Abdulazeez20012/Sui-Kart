import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { auth } from '../middleware/auth';
import { suiService } from '../services/SuiService';

const router = Router();
const prisma = new PrismaClient();

/**
 * Get active tournaments
 */
router.get('/', async (req: Request, res: Response) => {
    try {
        const tournaments = await prisma.tournament.findMany({
            where: {
                status: { in: ['OPEN', 'RUNNING'] },
            },
            include: {
                _count: {
                    select: { entries: true },
                },
            },
            orderBy: { startTime: 'asc' },
        });

        res.json({ tournaments });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch tournaments' });
    }
});

/**
 * Get tournament details
 */
router.get('/:id', async (req: Request, res: Response) => {
    try {
        const tournament = await prisma.tournament.findUnique({
            where: { id: req.params.id },
            include: {
                entries: {
                    include: {
                        user: {
                            select: {
                                displayName: true,
                                suinsName: true,
                                avatarUrl: true,
                            },
                        },
                    },
                    orderBy: { position: 'asc' },
                },
            },
        });

        if (!tournament) {
            return res.status(404).json({ error: 'Tournament not found' });
        }

        res.json({ tournament });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch tournament' });
    }
});

/**
 * Register for tournament
 */
router.post('/:id/register', auth, async (req: Request, res: Response) => {
    try {
        const tournamentId = req.params.id;
        const userId = (req as any).userId;

        const tournament = await prisma.tournament.findUnique({
            where: { id: tournamentId },
            include: { _count: { select: { entries: true } } },
        });

        if (!tournament) {
            return res.status(404).json({ error: 'Tournament not found' });
        }

        if (tournament.status !== 'OPEN') {
            return res.status(400).json({ error: 'Tournament not open for registration' });
        }

        if (tournament._count.entries >= tournament.maxParticipants) {
            return res.status(400).json({ error: 'Tournament is full' });
        }

        // Check if already registered
        const existing = await prisma.tournamentEntry.findUnique({
            where: {
                tournamentId_userId: {
                    tournamentId,
                    userId,
                },
            },
        });

        if (existing) {
            return res.status(400).json({ error: 'Already registered' });
        }

        // Create entry
        const entry = await prisma.tournamentEntry.create({
            data: {
                tournamentId,
                userId,
            },
        });

        // Update prize pool (mock - in production, execute on-chain escrow)
        await prisma.tournament.update({
            where: { id: tournamentId },
            data: {
                prizePool: {
                    increment: tournament.entryFee,
                },
            },
        });

        res.json({ success: true, entry });
    } catch (error) {
        console.error('Tournament registration error:', error);
        res.status(500).json({ error: 'Registration failed' });
    }
});

/**
 * Get leaderboard
 */
router.get('/:id/leaderboard', async (req: Request, res: Response) => {
    try {
        const entries = await prisma.tournamentEntry.findMany({
            where: {
                tournamentId: req.params.id,
                position: { not: null },
            },
            include: {
                user: {
                    select: {
                        displayName: true,
                        suinsName: true,
                        avatarUrl: true,
                    },
                },
            },
            orderBy: { position: 'asc' },
            take: 100,
        });

        res.json({ leaderboard: entries });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch leaderboard' });
    }
});

export default router;
