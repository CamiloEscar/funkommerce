import express from 'express';
import { PrismaClient } from '@prisma/client';
import { body, param, validationResult } from 'express-validator';
import { authMiddleware, adminMiddleware } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// Auth0 callback handler
router.get('/auth0-callback', async (req, res) => {
  const { sub, email, name } = req.user as { sub: string; email: string; name: string };
  try {
    const user = await prisma.user.upsert({
      where: { externalId: sub },
      update: { email, name },
      create: { externalId: sub, email, name, role: 'USER' },
    });
    res.redirect(process.env.FRONTEND_URL || '/');
  } catch (error) {
    console.error('Error in Auth0 callback:', error);
    res.status(500).json({ error: 'Error processing Auth0 callback' });
  }
});

// Get user profile
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { externalId: req.user?.sub },
      select: { id: true, name: true, email: true, role: true, createdAt: true }
    });
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ error: 'User not found' });
    }
  } catch (error) {
    console.error('Error fetching user profile:', error);
    res.status(500).json({ error: 'Error fetching user profile' });
  }
});

// Update user profile
router.put('/profile',
  authMiddleware,
  body('name').optional().notEmpty(),
  body('email').optional().isEmail(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email } = req.body;
    try {
      const updatedUser = await prisma.user.update({
        where: { externalId: req.user?.sub },
        data: { name, email },
        select: { id: true, name: true, email: true, role: true, createdAt: true }
      });
      res.json(updatedUser);
    } catch (error) {
      console.error('Error updating user profile:', error);
      res.status(500).json({ error: 'Error updating user profile' });
    }
});

// Get all users (admin only)
router.get('/',
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const users = await prisma.user.findMany({
        select: { id: true, name: true, email: true, role: true, createdAt: true }
      });
      res.json(users);
    } catch (error) {
      console.error('Error fetching users:', error);
      res.status(500).json({ error: 'Error fetching users' });
    }
});

// Update user role (admin only)
router.put('/:id/role',
  authMiddleware,
  adminMiddleware,
  param('id').isInt(),
  body('role').isIn(['USER', 'ADMIN']),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { role } = req.body;
    try {
      const updatedUser = await prisma.user.update({
        where: { id: Number(id) },
        data: { role },
        select: { id: true, name: true, email: true, role: true, createdAt: true }
      });
      res.json(updatedUser);
    } catch (error) {
      console.error('Error updating user role:', error);
      res.status(500).json({ error: 'Error updating user role' });
    }
});

// Delete a user (admin only)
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
      await prisma.user.delete({ where: { id: Number(id) } });
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting user:', error);
      res.status(500).json({ error: 'Error deleting user' });
    }
});

export default router;