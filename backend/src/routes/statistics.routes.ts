import { Router, Response } from 'express';
import { PrismaClient, ClothesCategory } from '@prisma/client';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Helper to get date range based on period
const getDateRange = (period: string, startDate?: string, endDate?: string) => {
    const now = new Date();
    let start: Date;
    let end: Date = endDate ? new Date(endDate) : now;

    if (startDate && endDate) {
        start = new Date(startDate);
    } else {
        switch (period) {
            case 'daily':
                start = new Date(now.setHours(0, 0, 0, 0));
                break;
            case 'monthly':
                start = new Date(now.getFullYear(), now.getMonth(), 1);
                break;
            case 'yearly':
                start = new Date(now.getFullYear(), 0, 1);
                break;
            default: // 'all-time'
                start = new Date(0);
        }
    }

    return { start, end };
};

// Get overview statistics
router.get('/overview', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.userId!;
        const { period = 'all-time', startDate, endDate } = req.query;

        const { start, end } = getDateRange(period as string, startDate as string, endDate as string);

        // Get total clothes
        const totalClothes = await prisma.clothes.count({
            where: { userId }
        });

        // Get total outfits in period
        const totalOutfits = await prisma.dailyOutfit.count({
            where: {
                userId,
                date: {
                    gte: start,
                    lte: end
                }
            }
        });

        // Get total items worn in period (count of outfit items)
        const totalItemsWorn = await prisma.dailyOutfitItem.count({
            where: {
                dailyOutfit: {
                    userId,
                    date: {
                        gte: start,
                        lte: end
                    }
                }
            }
        });

        res.json({
            totalClothes,
            totalOutfits,
            totalItemsWorn,
            averageItemsPerOutfit: totalOutfits > 0 ? totalItemsWorn / totalOutfits : 0,
            period,
            startDate: start,
            endDate: end
        });
    } catch (error) {
        console.error('Get overview error:', error);
        res.status(500).json({ error: 'Failed to fetch overview statistics' });
    }
});

// Get statistics by category
router.get('/by-category', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.userId!;
        const { period = 'all-time', startDate, endDate } = req.query;

        const { start, end } = getDateRange(period as string, startDate as string, endDate as string);

        const stats = [];

        for (const category of Object.values(ClothesCategory)) {
            // Total clothes in category
            const totalClothes = await prisma.clothes.count({
                where: { userId, category }
            });

            // Total times worn in period
            const timesWorn = await prisma.dailyOutfitItem.count({
                where: {
                    clothes: {
                        userId,
                        category
                    },
                    dailyOutfit: {
                        date: {
                            gte: start,
                            lte: end
                        }
                    }
                }
            });

            stats.push({
                category,
                totalClothes,
                timesWorn
            });
        }

        res.json(stats);
    } catch (error) {
        console.error('Get category stats error:', error);
        res.status(500).json({ error: 'Failed to fetch category statistics' });
    }
});

// Get most worn items
router.get('/most-worn', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.userId!;
        const { period = 'all-time', startDate, endDate, category, limit = '10' } = req.query;

        const { start, end } = getDateRange(period as string, startDate as string, endDate as string);

        // Build where clause for clothes
        const clothesWhere: any = { userId };
        if (category && Object.values(ClothesCategory).includes(category as ClothesCategory)) {
            clothesWhere.category = category;
        }

        // Get clothes with wear count
        const clothes = await prisma.clothes.findMany({
            where: clothesWhere,
            include: {
                outfitItems: {
                    where: {
                        dailyOutfit: {
                            date: {
                                gte: start,
                                lte: end
                            }
                        }
                    }
                },
                tags: {
                    include: {
                        tag: true
                    }
                }
            }
        });

        // Calculate wear count and sort
        const clothesWithCount = clothes
            .map(item => ({
                ...item,
                wearCount: item.outfitItems.length,
                tags: item.tags.map(ct => ct.tag),
                outfitItems: undefined // Remove from response
            }))
            .filter(item => item.wearCount > 0)
            .sort((a, b) => b.wearCount - a.wearCount)
            .slice(0, parseInt(limit as string));

        res.json(clothesWithCount);
    } catch (error) {
        console.error('Get most worn error:', error);
        res.status(500).json({ error: 'Failed to fetch most worn items' });
    }
});

// Get least worn items
router.get('/least-worn', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.userId!;
        const { period = 'all-time', startDate, endDate, category, limit = '10' } = req.query;

        const { start, end } = getDateRange(period as string, startDate as string, endDate as string);

        // Build where clause for clothes
        const clothesWhere: any = { userId };
        if (category && Object.values(ClothesCategory).includes(category as ClothesCategory)) {
            clothesWhere.category = category;
        }

        // Get clothes with wear count
        const clothes = await prisma.clothes.findMany({
            where: clothesWhere,
            include: {
                outfitItems: {
                    where: {
                        dailyOutfit: {
                            date: {
                                gte: start,
                                lte: end
                            }
                        }
                    }
                },
                tags: {
                    include: {
                        tag: true
                    }
                }
            }
        });

        // Calculate wear count and sort
        const clothesWithCount = clothes
            .map(item => ({
                ...item,
                wearCount: item.outfitItems.length,
                tags: item.tags.map(ct => ct.tag),
                outfitItems: undefined // Remove from response
            }))
            .sort((a, b) => a.wearCount - b.wearCount)
            .slice(0, parseInt(limit as string));

        res.json(clothesWithCount);
    } catch (error) {
        console.error('Get least worn error:', error);
        res.status(500).json({ error: 'Failed to fetch least worn items' });
    }
});

export default router;
