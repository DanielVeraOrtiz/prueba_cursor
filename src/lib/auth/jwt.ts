import jwt, { type JwtPayload, type Secret, type SignOptions } from 'jsonwebtoken';
import type { NextFunction, Request, Response } from 'express';
import dotenv from 'dotenv';

dotenv.config();

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const scope = req.user?.scope;
  if (!Array.isArray(scope) || !scope.includes('admin')) {
    res.status(403).type('text/plain').send('You are not a admin');
    return;
  }
  next();
}

export function createToken(
  arrayScope: unknown,
  userId: string | number,
  expiresIn: SignOptions['expiresIn'],
): string {
  const payload: JwtPayload & { scope?: unknown } = {
    scope: arrayScope as string[] | undefined,
  };

  const secret = process.env.JWT_SECRET as Secret;
  const options: SignOptions = {
    subject: userId.toString(),
    expiresIn,
  };

  return jwt.sign(payload, secret, options);
}
