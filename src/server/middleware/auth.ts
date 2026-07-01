import { Response, NextFunction } from 'express';
import { auth, UnauthorizedError } from 'express-oauth2-jwt-bearer';
import { AuthRequest } from '../../../custom';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const authMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  const auth0Middleware = auth({
    audience: process.env.AUTH0_AUDIENCE,
    issuerBaseURL: process.env.AUTH0_ISSUER,
    tokenSigningAlg: 'RS256'
  });

  auth0Middleware(req, res, (err) => {
    if (err) {
      console.error('Auth0 Middleware Error:', err);
      if (err instanceof UnauthorizedError) {
        res.status(401).json({
          error: 'Authentication failed',
          details: err.message
        });
      } else {
        res.status(500).json({
          error: 'Internal server error',
          details: 'An unexpected error occurred during authentication'
        });
      }
      return;
    }
    next();
  });
};

export const adminMiddleware = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.auth?.payload.sub;

    if (!userId) {
      res.status(401).json({
        error: 'Authentication required',
        details: 'User ID not found in the token'
      });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { externalId: userId },
      select: { role: true }
    });

    if (!user || user.role !== 'ADMIN') {
      res.status(403).json({
        error: 'Access denied',
        details: 'Admin privileges required'
      });
      return;
    }

    next();
  } catch (error) {
    console.error('Admin Middleware Error:', error);
    res.status(500).json({
      error: 'Internal server error',
      details: 'An unexpected error occurred while checking admin status'
    });
  }
};