import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import { suiService } from '../services/SuiService';

const router = Router();
const prisma = new PrismaClient();

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';

/**
 * zkLogin callback handler
 * 
 * In production, this would:
 * 1. Verify OAuth token from Google/Apple
 * 2. Derive Sui address from zkLogin
 * 3. Create/update user in database
 * 4. Mint starter kart if new user
 * 5. Generate JWT session token
 */
router.post('/zklogin/callback', async (req: Request, res: Response) => {
    try {
        const { provider, idToken, nonce } = req.body;

        // STUB: In production, verify ID token with provider
        // const payload = await verifyGoogleToken(idToken);

        // Mock user data for demo
        const mockSub = `${provider}_${Date.now()}`;
        const mock SuiAddress = '0x' + Buffer.from(mockSub).toString('hex').slice(0, 64).padEnd(64, '0');

        // Check if user exists
        let user = await prisma.user.findUnique({
            where: { zkLoginSub: mockSub },
        });

        // Create new user if first login
        if (!user) {
            user = await prisma.user.create({
                data: {
                    suiAddress: mockSuiAddress,
                    zkLoginProvider: provider,
                    zkLoginSub: mockSub,
                    displayName: `Racer_${Math.random().toString(36).slice(2, 8)}`,
                },
            });

            // Mint starter kart
            try {
                const kartObjectId = await suiService.mintStarterKart(mockSuiAddress);

                // Save kart to database
                await prisma.kart.create({
                    data: {
                        objectId: kartObjectId,
                        userId: user.id,
                        name: 'Starter Kart',
                        isStarter: true,
                    },
                });
            } catch (error) {
                console.error('Failed to mint starter kart:', error);
                // Continue anyway - user can try minting later
            }
        }

        // Update last login
        await prisma.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
        });

        // Generate JWT
        const token = jwt.sign(
            {
                userId: user.id,
                suiAddress: user.suiAddress,
            },
            JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        // Save session
        await prisma.session.create({
            data: {
                userId: user.id,
                suiAddress: user.suiAddress,
                token,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            },
        });

        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                suiAddress: user.suiAddress,
                displayName: user.displayName,
                suinsName: user.suinsName,
            },
        });
    } catch (error) {
        console.error('zkLogin callback error:', error);
        res.status(500).json({ error: 'Authentication failed' });
    }
});

/**
 * Verify session token
 */
router.get('/verify', async (req: Request, res: Response) => {
    try {
        const token = req.headers.authorization?.replace('Bearer ', '');

        if (!token) {
            return res.status(401).json({ error: 'No token provided' });
        }

        const decoded = jwt.verify(token, JWT_SECRET) as any;

        const session = await prisma.session.findUnique({
            where: { token },
            include: { user: true },
        });

        if (!session || session.expiresAt < new Date()) {
            return res.status(401).json({ error: 'Invalid or expired token' });
        }

        res.json({
            valid: true,
            user: {
                id: decoded.userId,
                suiAddress: decoded.suiAddress,
            },
        });
    } catch (error) {
        res.status(401).json({ error: 'Invalid token' });
    }
});

/**
 * Logout
 */
router.post('/logout', async (req: Request, res: Response) => {
    try {
        const token = req.headers.authorization?.replace('Bearer ', '');

        if (token) {
            await prisma.session.deleteMany({
                where: { token },
            });
        }

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Logout failed' });
    }
});

export default router;
