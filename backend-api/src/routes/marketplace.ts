import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { auth } from '../middleware/auth';
import { deepBookService } from '../services/DeepBookService';

const router = Router();
const prisma = new PrismaClient();

/**
 * Get marketplace listings
 */
router.get('/listings', async (req: Request, res: Response) => {
    try {
        const { type, rarity, sort = 'createdAt', order = 'desc' } = req.query;

        const where: any = { isListed: true };

        if (type) where.type = type;
        if (rarity) where.rarity = parseInt(rarity as string);

        const listings = await prisma.item.findMany({
            where,
            orderBy: { [sort as string]: order },
            include: {
                user: {
                    select: {
                        displayName: true,
                        suinsName: true,
                    },
                },
            },
        });

        // Enrich with DeepBook prices
        const enrichedListings = await Promise.all(
            listings.map(async (item) => {
                const priceQuote = await deepBookService.getPriceQuote(item.type, item.rarity);
                return {
                    ...item,
                    marketPrice: priceQuote.midPrice.toString(),
                    estimatedValue: priceQuote.midPrice.toString(),
                };
            })
        );

        res.json({ listings: enrichedListings });
    } catch (error) {
        console.error('Marketplace listings error:', error);
        res.status(500).json({ error: 'Failed to fetch listings' });
    }
});

/**
 * List item for sale
 */
router.post('/list', auth, async (req: Request, res: Response) => {
    try {
        const { itemId, price } = req.body;

        const item = await prisma.item.findFirst({
            where: {
                id: itemId,
                userId: (req as any).userId,
            },
        });

        if (!item) {
            return res.status(404).json({ error: 'Item not found' });
        }

        if (item.isListed) {
            return res.status(400).json({ error: 'Item already listed' });
        }

        const updatedItem = await prisma.item.update({
            where: { id: itemId },
            data: {
                isListed: true,
                listingPrice: BigInt(price),
            },
        });

        res.json({ success: true, item: updatedItem });
    } catch (error) {
        res.status(500).json({ error: 'Failed to list item' });
    }
});

/**
 * Unlist item
 */
router.post('/unlist', auth, async (req: Request, res: Response) => {
    try {
        const { itemId } = req.body;

        const item = await prisma.itemfindFirst({
            where: {
                id: itemId,
                userId: (req as any).userId,
            },
        });

        if (!item) {
            return res.status(404).json({ error: 'Item not found' });
        }

        const updatedItem = await prisma.item.update({
            where: { id: itemId },
            data: {
                isListed: false,
                listingPrice: null,
            },
        });

        res.json({ success: true, item: updatedItem });
    } catch (error) {
        res.status(500).json({ error: 'Failed to unlist item' });
    }
});

/**
 * Purchase item (mock implementation)
 */
router.post('/purchase', auth, async (req: Request, res: Response) => {
    try {
        const { itemId } = req.body;

        const item = await prisma.item.findUnique({
            where: { id: itemId },
            include: { user: true },
        });

        if (!item || !item.isListed) {
            return res.status(404).json({ error: 'Item not available' });
        }

        const buyer = await prisma.user.findUnique({
            where: { id: (req as any).userId },
        });

        if (!buyer) {
            return res.status(404).json({ error: 'Buyer not found' });
        }

        // Mock purchase (in production, execute on-chain via Kiosk + DeepBook)
        const updatedItem = await prisma.item.update({
            where: { id: itemId },
            data: {
                userId: buyer.id,
                isListed: false,
                listingPrice: null,
            },
        });

        res.json({
            success: true,
            item: updatedItem,
            message: 'Purchase successful',
        });
    } catch (error) {
        res.status(500).json({ error: 'Purchase failed' });
    }
});

/**
 * Get price quote from DeepBook
 */
router.get('/price/:type/:rarity', async (req: Request, res: Response) => {
    try {
        const { type, rarity } = req.params;
        const quote = await deepBookService.getPriceQuote(type, parseInt(rarity));

        res.json({
            type,
            rarity: parseInt(rarity),
            bidPrice: quote.bidPrice.toString(),
            askPrice: quote.askPrice.toString(),
            midPrice: quote.midPrice.toString(),
            volume24h: quote.volume24h.toString(),
            lastUpdated: quote.lastUpdated,
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch price' });
    }
});

export default router;
