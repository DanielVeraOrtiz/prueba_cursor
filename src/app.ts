import express, { type ErrorRequestHandler, type RequestHandler } from 'express';
import morgan from 'morgan'; // Como koa-logger
import cors from 'cors';
import { expressjwt } from 'express-jwt';
import dotenv from 'dotenv';

import authRoutes from './routes/authentication';
import usersRoutes from './routes/users';
import favoritesRoutes from './routes/favorites';
import testRoutes from './tests/test-routes';

dotenv.config();

const app = express(); // app = new Koa();

const allowedOrigins = ['http://localhost:5173', 'https://classic-games-page.vercel.app'];

// Con otra sintaxis, pero es prácticamente lo mismo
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

app.use(morgan('dev')); // app.use(koaLogger());
app.use(express.json()); // app.use(koaBody());

// En lugar de usar router.routes(), funciona colocar la ruta importada directamente
// sin .routes(). En lugar de importar todas las rutas desde un router.ts, importa cada ruta aqui.
// Supongo que se podría volver a hacer, pero no hay paralelismo con koa-router. Entonces las rutas van
// directos en app.use en lugar de un intermediario.
if (process.env.NODE_ENV === 'test') {
  app.use(testRoutes);
}

app.use(authRoutes);

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
  throw new Error('JWT_SECRET is not set');
}

// router.use(jwtMiddleware({ secret: process.env.JWT_SECRET })); A partir de aquí se protegen las rutas.
app.use(
  expressjwt({
    secret: jwtSecret,
    algorithms: ['HS256'],
    requestProperty: 'user',
  }),
);

app.use('/users', usersRoutes);
app.use('/favorites', favoritesRoutes);

// Se importan types de express, sin ellos no tiene ni idea que son _req y res.
const helloWorld: RequestHandler = (_req, res) => {
  res.send('Hola Mundo');
};
app.use(helloWorld);

const handleJwtAndUnhandled: ErrorRequestHandler = (err, _req, res, next) => {
  // Este middleware solo corre cuando un error se propaga con next(err) o throw.
  // Si una ruta ya respondió dentro de su catch, este bloque no se ejecuta.
  const e = err as { name?: string; message?: string };
  if (e.name === 'UnauthorizedError') {
    res.status(401).type('text/plain').send(e.message ?? 'Unauthorized');
    return;
  }
  next(err);
};

app.use(handleJwtAndUnhandled);

export default app;
