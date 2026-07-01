import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import authMiddleware from '../middleware/auth';
import { isAdmin } from '../middleware/isAdmin';

const router = Router();
const prisma = new PrismaClient();

// Product validation schema
const productSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  price: z.number().positive(),
  stock: z.number().int().min(0),
  imageUrl: z.string().url(),
  categoryId: z.string()
});

// Get all products with optional filters
router.get('/', async (req, res) => {
  const { category, search, sort } = req.query;

  const where: any = {};
  if (category) {
    where.categoryId = category;
  }
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } }
    ];
  }

  const orderBy: any = {};
  if (sort === 'price_asc') {
    orderBy.price = 'asc';
  } else if (sort === 'price_desc') {
    orderBy.price = 'desc';
  }

  const products = await prisma.product.findMany({
    where,
    orderBy,
    include: {
      category: true,
      reviews: {
        include: {
          user: {
            select: {
              name: true
            }
          }
        }
      }
    }
  });

  res.json(products);
});

// Get product by ID
router.get('/:id', async (req, res) => {
  const { id } = req.params;

  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      reviews: {
        include: {
          user: {
            select: {
              name: true
            }
          }
        }
      }
    }
  });

  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  res.json(product);
});

// Create product (admin only)
router.post('/', authMiddleware, isAdmin, async (req, res) => {
  try {
    const data = productSchema.parse(req.body);
    
    const product = await prisma.product.create({
      data,
      include: {
        category: true
      }
    });

    res.status(201).json(product);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    throw error;
  }
});

// Update product (admin only)
router.put('/:id', authMiddleware, isAdmin, async (req, res) => {
  const { id } = req.params;

  try {
    const data = productSchema.parse(req.body);
    
    const product = await prisma.product.update({
      where: { id },
      data,
      include: {
        category: true
      }
    });

    res.json(product);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    throw error;
  }
});

// Delete product (admin only)
router.delete('/:id', authMiddleware, isAdmin, async (req, res) => {
  const { id } = req.params;

  await prisma.product.delete({
    where: { id }
  });

  res.status(204).send();
});

export default router;