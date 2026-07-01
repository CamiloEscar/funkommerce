import { Express } from 'express';
import { authMiddleware } from '../middleware/auth';
import { isAdmin } from '../middleware/isAdmin';
import productRoutes from './products';
import categoryRoutes from './categories';
import orderRoutes from './orders';
import userRoutes from './users';
import reviewRoutes from './reviews';

export const configureRoutes = (app: Express): void => {
  // Public routes
  app.use('/api/products', productRoutes);
  app.use('/api/categories', categoryRoutes);

  // Protected routes
  app.use('/api/orders', authMiddleware, orderRoutes);
  app.use('/api/reviews', authMiddleware, reviewRoutes);

  // Admin routes
  app.use('/api/users', authMiddleware, isAdmin, userRoutes);

  
};