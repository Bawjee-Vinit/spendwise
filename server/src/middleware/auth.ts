import { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

/** Protects a route: requires "Authorization: Bearer <jwt>" and sets req.userId. */
export const protect: RequestHandler = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Not authorized: token missing' });
    return;
  }
  try {
    const payload = jwt.verify(header.split(' ')[1], env.jwtSecret) as { id: string };
    req.userId = payload.id;
    next();
  } catch {
    res.status(401).json({ message: 'Session expired. Please log in again' });
  }
};
