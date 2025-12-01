import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { auth } from '../middleware/auth';
import { sealService } from '../services/SealService';

const router = Router();
const prisma = new PrismaClient();

/**
 * Submit race result
 */
router.post('/result', auth, async (req: Request, res: Response) => {
    try {
        const { raceId, position, lapTime, totalTime, sealDigest } = req.body;
        const userId = (req as any).userId;

        // Verify Seal proof if provided
        let isVerified = false;
        if (sealDigest) {
            try {
                const proof = await sealService.verifyProof({ raceId, digest: sealDigest } as any);
                isVerified = Boolean(proof);
            } catch (error) {
                console.warn('Failed to verify Seal proof:', error);
            }
        }

        // Save race result
        const result = await prisma.raceResult.create({
            data: {
                raceId,
                userId,
                position,
                lapTime,
                totalTime,
                sealDigest,
                isVerified,
            },
        });

        // Update user stats
        await prisma.user.update({
            where: { id: userId },
            data: {
                totalRaces: { increment: 1 },
                ...(position === 1 && { totalWins: { increment: 1 } }),
            },
        });

        res.json({ success: true, result });
    } catch (error) {
        console.error('Race result submission error:', error);
        res.status(500).json({ error: 'Failed to submit result' });
    }
});

/**
 * Get race results for a specific race
 */
router.get('/:raceId/results', async (req: Request, res: Response) => {
    try {
        const results = await prisma.raceResult.findMany({
            where: { raceId: req.params.raceId },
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
        });

        res.json({ results });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch results' });
    }
});

export default router;
