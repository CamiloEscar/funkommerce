import { Request, Response, NextFunction } from 'express';
import { prisma } from '..';

export const checkRole = (allowedRoles: string[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const externalId = req.user?.sub;

      if (!externalId) {
        return res.status(401).json({ 
          error: 'Authentication required',
          details: 'No user ID found in request'
        });
      }

      const user = await prisma.user.findUnique({
        where: { externalId },
        select: { role: true }
      });

      if (!user || !allowedRoles.includes(user.role)) {
        return res.status(403).json({ 
          error: 'Forbidden',
          details: 'Insufficient permissions for this resource'
        });
      }

      next();
    } catch (error) {
      console.error('Role Check Error:', error);
      return res.status(500).json({ 
        error: 'Internal server error',
        details: 'Error checking user role'
      });
    }
  };
};