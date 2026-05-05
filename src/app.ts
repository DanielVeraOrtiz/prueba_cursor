import express, { type ErrorRequestHandler, type RequestHandler } from 'express';
import morgan from 'morgan';
import cors from 'cors';
import { expressjwt } from 'express-jwt';
import dotenv from 'dotenv';

import authRoutes from './routes/authentication';
import usersRoutes from './routes/users';
import favoritesRoutes from './routes/favorites';
import testRoutes from './tests/test-routes';

dotenv.config();

const app = express();

const allowedOrigins = ['http://localhost:5173', 'https://classic-games-page.vercel.app'];

app.use(
  cors({
    origin(requestOrigin, callback) {
      if (
        !requestOrigin ||
        allowedOrigins.includes(requestOrigin) ||
        requestOrigin.endsWith('.vercel.app')
      ) {
        callback(null, requestOrigin ?? true);
        return;
      }
      callback(null, false);
    },
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);

app.use(morgan('dev'));
app.use(express.json());

if (process.env.NODE_ENV === 'test') {
  app.use(testRoutes);
}

app.use(authRoutes);

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
  throw new Error('JWT_SECRET is not set');
}

app.use(
  expressjwt({
    secret: jwtSecret,
    algorithms: ['HS256'],
    requestProperty: 'user',
  }),
);

app.use('/users', usersRoutes);
app.use('/favorites', favoritesRoutes);

const helloWorld: RequestHandler = (_req, res) => {
  res.send('Hola Mundo');
};
app.use(helloWorld);

const handleJwtAndUnhandled: ErrorRequestHandler = (err, _req, res, next) => {
  const e = err as { name?: string; message?: string };
  if (e.name === 'UnauthorizedError') {
    res.status(401).type('text/plain').send(e.message ?? 'Unauthorized');
    return;
  }
  next(err);
};

app.use(handleJwtAndUnhandled);

export default app;
