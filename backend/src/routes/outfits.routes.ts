import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Get all outfits for user
router.get('/', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.userId!;
        const { startDate, endDate } = req.query;

        const where: any = { userId };

        // Add date filters if provided
        if (startDate || endDate) {
            where.date = {};
            if (startDate) where.date.gte = new Date(startDate as string);
            if (endDate) where.date.lte = new Date(endDate as string);
        }

        const outfits = await prisma.dailyOutfit.findMany({
            where,
            include: {
                items: {
                    include: {
                        clothes: {
                            include: {
                                tags: {
                                    include: {
                                        tag: true
                                    }
                                }
                            }
                        }
                    }
                }
            },
            orderBy: { date: 'desc' }
        });

        // Format response
        const formattedOutfits = outfits.map(outfit => ({
            ...outfit,
            items: outfit.items.map(item => ({
                ...item.clothes,
                tags: item.clothes.tags.map(ct => ct.tag)
            }))
        }));

        res.json(formattedOutfits);
    } catch (error) {
        console.error('Get outfits error:', error);
        res.status(500).json({ error: 'Failed to fetch outfits' });
    }
});

// Get single outfit
router.get('/:id', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.userId!;
        const { id } = req.params;

        const outfit = await prisma.dailyOutfit.findFirst({
            where: { id, userId },
            include: {
                items: {
                    include: {
                        clothes: {
                            include: {
                                tags: {
                                    include: {
                                        tag: true
                                    }
                                }
                            }
                        }
                    }
                }
            }
        });

        if (!outfit) {
            res.status(404).json({ error: 'Outfit not found' });
            return;
        }

        const formattedOutfit = {
            ...outfit,
            items: outfit.items.map(item => ({
                ...item.clothes,
                tags: item.clothes.tags.map(ct => ct.tag)
            }))
        };

        res.json(formattedOutfit);
    } catch (error) {
        console.error('Get outfit error:', error);
        res.status(500).json({ error: 'Failed to fetch outfit' });
    }
});

// Create outfit
router.post('/', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.userId!;
        const { date, clothesIds } = req.body;

        // Validation
        if (!date || !clothesIds || !Array.isArray(clothesIds) || clothesIds.length === 0) {
            res.status(400).json({ error: 'Date and clothesIds are required' });
            return;
        }

        // Verify all clothes belong to user
        const clothes = await prisma.clothes.findMany({
            where: {
                id: { in: clothesIds },
                userId
            }
        });

        if (clothes.length !== clothesIds.length) {
            res.status(400).json({ error: 'Some clothes do not exist or do not belong to you' });
            return;
        }

        // Create outfit
        const outfit = await prisma.dailyOutfit.create({
            data: {
                userId,
                date: new Date(date),
                items: {
                    create: clothesIds.map((clothesId: string) => ({
                        clothesId
                    }))
                }
            },
            include: {
                items: {
                    include: {
                        clothes: {
                            include: {
                                tags: {
                                    include: {
                                        tag: true
                                    }
                                }
                            }
                        }
                    }
                }
            }
        });

        const formattedOutfit = {
            ...outfit,
            items: outfit.items.map(item => ({
                ...item.clothes,
                tags: item.clothes.tags.map(ct => ct.tag)
            }))
        };

        res.status(201).json(formattedOutfit);
    } catch (error) {
        console.error('Create outfit error:', error);
        res.status(500).json({ error: 'Failed to create outfit' });
    }
});

// Update outfit
router.put('/:id', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.userId!;
        const { id } = req.params;
        const { clothesIds } = req.body;

        // Check ownership
        const existingOutfit = await prisma.dailyOutfit.findFirst({
            where: { id, userId }
        });

        if (!existingOutfit) {
            res.status(404).json({ error: 'Outfit not found' });
            return;
        }

        // Validation
        if (!clothesIds || !Array.isArray(clothesIds) || clothesIds.length === 0) {
            res.status(400).json({ error: 'clothesIds are required' });
            return;
        }

        // Verify all clothes belong to user
        const clothes = await prisma.clothes.findMany({
            where: {
                id: { in: clothesIds },
                userId
            }
        });

        if (clothes.length !== clothesIds.length) {
            res.status(400).json({ error: 'Some clothes do not exist or do not belong to you' });
            return;
        }

        // Delete existing items
        await prisma.dailyOutfitItem.deleteMany({
            where: { dailyOutfitId: id }
        });

        // Create new items
        await prisma.dailyOutfitItem.createMany({
            data: clothesIds.map((clothesId: string) => ({
                dailyOutfitId: id,
                clothesId
            }))
        });

        // Fetch updated outfit
        const outfit = await prisma.dailyOutfit.findUnique({
            where: { id },
            include: {
                items: {
                    include: {
                        clothes: {
                            include: {
                                tags: {
                                    include: {
                                        tag: true
                                    }
                                }
                            }
                        }
                    }
                }
            }
        });

        const formattedOutfit = {
            ...outfit,
            items: outfit!.items.map(item => ({
                ...item.clothes,
                tags: item.clothes.tags.map(ct => ct.tag)
            }))
        };

        res.json(formattedOutfit);
    } catch (error) {
        console.error('Update outfit error:', error);
        res.status(500).json({ error: 'Failed to update outfit' });
    }
});

// Delete outfit
router.delete('/:id', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.userId!;
        const { id } = req.params;

        // Check ownership
        const outfit = await prisma.dailyOutfit.findFirst({
            where: { id, userId }
        });

        if (!outfit) {
            res.status(404).json({ error: 'Outfit not found' });
            return;
        }

        // Delete (cascades to items)
        await prisma.dailyOutfit.delete({
            where: { id }
        });

        res.json({ message: 'Outfit deleted successfully' });
    } catch (error) {
        console.error('Delete outfit error:', error);
        res.status(500).json({ error: 'Failed to delete outfit' });
    }
});

export default router;
