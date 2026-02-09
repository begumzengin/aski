import { Router, Response } from 'express';
import { PrismaClient, ClothesCategory } from '@prisma/client';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { upload } from '../utils/upload';

const router = Router();
const prisma = new PrismaClient();

// Get all clothes for user
router.get('/', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.userId!;
        const { category } = req.query;

        const where: any = { userId };
        if (category && Object.values(ClothesCategory).includes(category as ClothesCategory)) {
            where.category = category;
        }

        const clothes = await prisma.clothes.findMany({
            where,
            include: {
                tags: {
                    include: {
                        tag: true
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        // Format response to include tags as array
        const formattedClothes = clothes.map(item => ({
            ...item,
            tags: item.tags.map(ct => ct.tag)
        }));

        res.json(formattedClothes);
    } catch (error) {
        console.error('Get clothes error:', error);
        res.status(500).json({ error: 'Failed to fetch clothes' });
    }
});

// Get single clothes item
router.get('/:id', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.userId!;
        const { id } = req.params;

        const clothes = await prisma.clothes.findFirst({
            where: { id, userId },
            include: {
                tags: {
                    include: {
                        tag: true
                    }
                }
            }
        });

        if (!clothes) {
            res.status(404).json({ error: 'Clothes not found' });
            return;
        }

        const formattedClothes = {
            ...clothes,
            tags: clothes.tags.map(ct => ct.tag)
        };

        res.json(formattedClothes);
    } catch (error) {
        console.error('Get clothes error:', error);
        res.status(500).json({ error: 'Failed to fetch clothes' });
    }
});

// Create clothes
router.post('/', authMiddleware, upload.single('image'), async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.userId!;
        const { name, category, price, purchaseDate, tags } = req.body;

        // Validation
        if (!name || !category) {
            res.status(400).json({ error: 'Name and category are required' });
            return;
        }

        if (!Object.values(ClothesCategory).includes(category as ClothesCategory)) {
            res.status(400).json({ error: 'Invalid category' });
            return;
        }

        // Get image URL if file was uploaded
        const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

        // Parse tags if provided
        const tagNames = tags ? (typeof tags === 'string' ? JSON.parse(tags) : tags) : [];

        // Create clothes
        const clothes = await prisma.clothes.create({
            data: {
                userId,
                name,
                category: category as ClothesCategory,
                price: price ? parseFloat(price) : null,
                purchaseDate: purchaseDate ? new Date(purchaseDate) : null,
                imageUrl
            }
        });

        // Handle tags
        if (tagNames.length > 0) {
            for (const tagName of tagNames) {
                // Get or create tag
                let tag = await prisma.tag.findFirst({
                    where: { userId, name: tagName }
                });

                if (!tag) {
                    tag = await prisma.tag.create({
                        data: { userId, name: tagName }
                    });
                }

                // Link tag to clothes
                await prisma.clothesTag.create({
                    data: {
                        clothesId: clothes.id,
                        tagId: tag.id
                    }
                });
            }
        }

        // Fetch the created clothes with tags
        const createdClothes = await prisma.clothes.findUnique({
            where: { id: clothes.id },
            include: {
                tags: {
                    include: {
                        tag: true
                    }
                }
            }
        });

        const formattedClothes = {
            ...createdClothes,
            tags: createdClothes!.tags.map(ct => ct.tag)
        };

        res.status(201).json(formattedClothes);
    } catch (error) {
        console.error('Create clothes error:', error);
        res.status(500).json({ error: 'Failed to create clothes' });
    }
});

// Update clothes
router.put('/:id', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.userId!;
        const { id } = req.params;
        const { name, category, price, purchaseDate, tags } = req.body;

        // Check ownership
        const existingClothes = await prisma.clothes.findFirst({
            where: { id, userId }
        });

        if (!existingClothes) {
            res.status(404).json({ error: 'Clothes not found' });
            return;
        }

        // Update clothes
        const updateData: any = {};
        if (name !== undefined) updateData.name = name;
        if (category !== undefined) updateData.category = category;
        if (price !== undefined) updateData.price = price ? parseFloat(price) : null;
        if (purchaseDate !== undefined) updateData.purchaseDate = purchaseDate ? new Date(purchaseDate) : null;

        const clothes = await prisma.clothes.update({
            where: { id },
            data: updateData
        });

        // Update tags if provided
        if (tags !== undefined) {
            // Delete existing tag associations
            await prisma.clothesTag.deleteMany({
                where: { clothesId: id }
            });

            // Add new tags
            const tagNames = Array.isArray(tags) ? tags : [];
            for (const tagName of tagNames) {
                let tag = await prisma.tag.findFirst({
                    where: { userId, name: tagName }
                });

                if (!tag) {
                    tag = await prisma.tag.create({
                        data: { userId, name: tagName }
                    });
                }

                await prisma.clothesTag.create({
                    data: {
                        clothesId: clothes.id,
                        tagId: tag.id
                    }
                });
            }
        }

        // Fetch updated clothes with tags
        const updatedClothes = await prisma.clothes.findUnique({
            where: { id },
            include: {
                tags: {
                    include: {
                        tag: true
                    }
                }
            }
        });

        const formattedClothes = {
            ...updatedClothes,
            tags: updatedClothes!.tags.map(ct => ct.tag)
        };

        res.json(formattedClothes);
    } catch (error) {
        console.error('Update clothes error:', error);
        res.status(500).json({ error: 'Failed to update clothes' });
    }
});

// Delete clothes
router.delete('/:id', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.userId!;
        const { id } = req.params;

        // Check ownership
        const clothes = await prisma.clothes.findFirst({
            where: { id, userId }
        });

        if (!clothes) {
            res.status(404).json({ error: 'Clothes not found' });
            return;
        }

        // Delete (cascades to tags and outfit items)
        await prisma.clothes.delete({
            where: { id }
        });

        res.json({ message: 'Clothes deleted successfully' });
    } catch (error) {
        console.error('Delete clothes error:', error);
        res.status(500).json({ error: 'Failed to delete clothes' });
    }
});

export default router;
