import type { JwtPayload } from 'jsonwebtoken';

declare global {
  namespace Express {
    interface UserPayload extends JwtPayload {
      scope?: string[];
    }

    interface Request {
      /** Decoded JWT (express-jwt `requestProperty: 'user'`) */
      user?: UserPayload;
    }
  }
}

export {};
