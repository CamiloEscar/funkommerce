import { Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../../../custom';

const prisma = new PrismaClient();

export const isAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.sub) {
      res.status(401).json({ 
        error: 'Authentication required',
        details: 'No user ID found in request'
      });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { 
        externalId: req.user.sub
      },
      select: { role: true, email: true }
    });

    if (!user) {
      res.status(404).json({ 
        error: 'User not found',
        details: 'User does not exist in database'
      });
      return;
    }

    if (user.role !== 'ADMIN') {
      res.status(403).json({ 
        error: 'Forbidden',
        details: 'Admin access required for this resource'
      });
      return;
    }

    req.user = {
      ...req.user,
      role: user.role,
      email: user.email
    };

    next();
  } catch (error) {
    console.error('Admin Check Error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      details: 'Error checking admin status'
    });
  }
};