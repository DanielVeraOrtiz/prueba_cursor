import jwt, { type JwtPayload, type Secret, type SignOptions } from 'jsonwebtoken';
import type { NextFunction, Request, Response } from 'express';
import dotenv from 'dotenv';

dotenv.config();

// El next deja pendiente el codigo y se ejecuta el handler del router.get o post lo que sea
// en este caso conviene ver si tiene el token correcto y si no pa fuera. En caso que lo tenga entonces
// next al codigo dentro del handler.

// Con requestProperty: 'user', el payload decodificado/verificado del JWT se guarda en req.user
// para los middlewares/rutas que vienen después (/users, /favorites, etc.).
export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const scope = req.user?.scope;
  if (!Array.isArray(scope) || !scope.includes('admin')) {
    res.status(403).type('text/plain').send('You are not a admin');
    return;
  }
  next();
}

export function createToken(
  arrayScope: string[] | undefined,
  userId: string | number,
  expiresIn: SignOptions['expiresIn'],
): string {
  // ===================== JWT =====================
  // Payload: información que se incluye dentro del token.
  // NO está cifrada, solo firmada.
  const payload: JwtPayload & { scope?: string[] } = {
    scope: arrayScope,
  };
  // Secret: clave privada del backend (NUNCA va al cliente)
  const secret = process.env.JWT_SECRET as Secret;
  // Opciones del token
  const options: SignOptions = {
    subject: userId.toString(),
    expiresIn,
  };
  // Firma del JWT:
  // header + payload + secret -> signature
  return jwt.sign(payload, secret, options);
}
