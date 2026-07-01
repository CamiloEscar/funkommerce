import express from 'express';
import { PrismaClient } from '@prisma/client';
import { body, param, validationResult } from 'express-validator';
import { authMiddleware, adminMiddleware } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// Get all categories
router.get('/', async (req, res) => {
  try {
    const categories = await prisma.category.findMany();
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching categories' });
  }
});

// Get a single category by ID
router.get('/:id', 
  param('id').isInt(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    try {
      const category = await prisma.category.findUnique({
        where: { id: Number(id) },
        include: { products: true }
      });
      if (category) {
        res.json(category);
      } else {
        res.status(404).json({ error: 'Category not found' });
      }
    } catch (error) {
      res.status(500).json({ error: 'Error fetching category' });
    }
});

// Create a new category (admin only)
router.post('/', 
  authMiddleware,
  adminMiddleware,
  body('name').isString().notEmpty().trim(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name } = req.body;
    try {
      const newCategory = await prisma.category.create({
        data: { name }
      });
      res.status(201).json(newCategory);
    } catch (error) {
      res.status(500).json({ error: 'Error creating category' });
    }
});

// Update a category (admin only)
router.put('/:id',
  authMiddleware,
  adminMiddleware,
  param('id').isInt(),
  body('name').isString().notEmpty().trim(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { name } = req.body;
    try {
      const updatedCategory = await prisma.category.update({
        where: { id: Number(id) },
        data: { name }
      });
      res.json(updatedCategory);
    } catch (error) {
      res.status(500).json({ error: 'Error updating category' });
    }
});

// Delete a category (admin only)
router.delete('/:id',
  authMiddleware,
  adminMiddleware,
  param('id').isInt(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    try {
      await prisma.category.delete({
        where: { id: Number(id) }
      });
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: 'Error deleting category' });
    }
});

export default router;