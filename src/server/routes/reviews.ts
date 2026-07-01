import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const router = Router();
const prisma = new PrismaClient();

// Review validation schema
const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().optional(),
  productId: z.string()
});

// Get product reviews
router.get('/product/:productId', async (req, res) => {
  const { productId } = req.params;

  const reviews = await prisma.review.findMany({
    where: { productId },
    include: {
      user: {
        select: {
          name: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  res.json(reviews);
});

// Create review
router.post('/', async (req, res) => {
  const userId = req.user.sub;

  try {
    const data = reviewSchema.parse(req.body);

    // Check if user has purchased the product
    const hasPurchased = await prisma.orderItem.findFirst({
      where: {
        productId: data.productId,
        order: {
          userId,
          status: 'DELIVERED'
        }
      }
    });

    if (!hasPurchased) {
      return res.status(403).json({ error: 'You must purchase and receive the product before reviewing it' });
    }

    // Check if user has already reviewed the product
    const existingReview = await prisma.review.findFirst({
      where: {
        userId,
        productId: data.productId
      }
    });

    if (existingReview) {
      return res.status(400).json({ error: 'You have already reviewed this product' });
    }

    const review = await prisma.review.create({
      data: {
        ...data,
        userId
      },
      include: {
        user: {
          select: {
            name: true
          }
        }
      }
    });

    res.status(201).json(review);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    throw error;
  }
});

// Update review
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const userId = req.user.sub;

  try {
    const data = reviewSchema.parse(req.body);

    const review = await prisma.review.findUnique({
      where: { id }
    });

    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    if (review.userId !== userId) {
      return res.status(403).json({ error: 'You can only update your own reviews' });
    }

    const updatedReview = await prisma.review.update({
      where: { id },
      data: {
        rating: data.rating,
        comment: data.comment
      },
      include: {
        user: {
          select: {
            name: true
          }
        }
      }
    });

    res.json(updatedReview);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    throw error;
  }
});

// Delete review
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  const userId = req.user.sub;

  const review = await prisma.review.findUnique({
    where: { id }
  });

  if (!review) {
    return res.status(404).json({ error: 'Review not found' });
  }

  if (review.userId !== userId) {
    return res.status(403).json({ error: 'You can only delete your own reviews' });
  }

  await prisma.review.delete({
    where: { id }
  });

  res.status(204).send();
});

export default router;