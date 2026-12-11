import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { User } from '../models/User';
import { HttpError } from '../utils/httpError';

function signToken(id: string): string {
  return jwt.sign({ id }, env.jwtSecret, { expiresIn: env.jwtExpires as jwt.SignOptions['expiresIn'] });
}

export async function register(req: Request, res: Response) {
  const { name, email, password } = req.body;
  const exists = await User.findOne({ email });
  if (exists) throw new HttpError(409, 'An account with this email already exists');

  const user = await User.create({ name, email, password });
  res.status(201).json({
    token: signToken(user.id),
    user: { id: user.id, name: user.name, email: user.email },
  });
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  const ok = user ? await bcrypt.compare(password, user.password) : false;
  if (!user || !ok) throw new HttpError(401, 'Incorrect email or password');

  res.json({
    token: signToken(user.id),
    user: { id: user.id, name: user.name, email: user.email },
  });
}

export async function me(req: Request, res: Response) {
  const user = await User.findById(req.userId);
  if (!user) throw new HttpError(401, 'Account no longer exists');
  res.json({ user: { id: user.id, name: user.name, email: user.email } });
}
