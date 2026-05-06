import { Router } from 'express'; // Tiene Router
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import { User } from '../db';
import { createToken } from '../lib/auth/jwt';

dotenv.config();

const router = Router();

//req para acceder a body, user, headers, query params, params
//res para status, type response, message
router.post('/signup', async (req, res) => {
  try {
    const authInfo = req.body as {
      username?: string;
      email?: string;
      password?: string;
    };  // ctx.request.body. Type assertion para decir que confie y trate al body como eso, en lugar de decir que authInfo
    //  es ese tipo

    const existingUser = await User.findOne({
      where: { email: authInfo.email },
    }); // Lo mismo, esta typeado solo por db.ts

    if (existingUser) {
      res.status(400).type('text/plain').send('The user by that email already exists');
      return;
      // ctx.body = 'The user by that email already exists';
      // ctx.status = 400;
      // return;
    }
    

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(authInfo.password ?? '', saltRounds);

    // Lo mismo, esta typeado por db.ts
    const user = await User.create({
      username: authInfo.username,
      email: authInfo.email,
      password: hashedPassword,
    });

    const token = createToken(['user'], user.id, '24h');

    res.status(201).json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
      access_token: token,
      token_type: 'Bearer',
      expires_in: 24 * 60 * 60,
    });
  } catch (err: unknown) {
    const sequelizeErr = err as { errors?: { message: string }[] };
    const message = sequelizeErr.errors?.[0]?.message ?? 'Bad request';
    res.status(400).type('text/plain').send(message);
    // Usa mucho ?, debido a que errors es opcional, sino colocas ? te dice que puede ser undefined.
    // ctx.body = err.errors[0].message; // Que no filtre errores con informacion sensible
    // ctx.status = 400;
  }
});

router.post('/login', async (req, res) => {
  try {
    const authInfo = req.body as { email?: string; password?: string };
    const user = await User.findOne({ where: { email: authInfo.email } });

    if (!user) {
      res.status(400).type('text/plain').send('Incorrect email or password');
      return;
    }

    const validPassword = await bcrypt.compare(authInfo.password ?? '', user.password);

    if (!validPassword) {
      res.status(400).type('text/plain').send('Incorrect email or password');
      return;
    }

    const token = createToken(['user'], user.id, '24h');

    res.status(200).json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
      access_token: token,
      token_type: 'Bearer',
      expires_in: 24 * 60 * 60,
    });
  } catch {
    res.status(400).type('text/plain').send('Could not sign in');
  }
});

export default router;
