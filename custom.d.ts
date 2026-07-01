import { Request } from 'express';
import { User } from '@prisma/client';

export interface AuthUser {
  sub: string;
  email?: string;
  role?: string;
}

export interface AuthRequest extends Request {
  user?: AuthUser;
}

declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}