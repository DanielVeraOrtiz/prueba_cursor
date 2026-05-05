import { Router } from 'express';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { sequelize, User, Game, Favorite } from '../db';

dotenv.config();

const router = Router();

if (process.env.NODE_ENV === 'test' && process.env.ENABLE_TEST_ROUTES === 'true') {
  router.post('/api/test/reset-db', async (req, res) => {
    if (req.headers['x-test-token'] !== process.env.TEST_TOKEN) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    await sequelize.sync({ force: true });

    res.status(200).json({ ok: true });
  });

  router.post('/api/test/users', async (req, res) => {
    if (req.headers['x-test-token'] !== process.env.TEST_TOKEN) {
      res.status(401).end();
      return;
    }

    const unique = crypto.randomUUID();

    const hashedPassword = await bcrypt.hash('Password1$', 10);

    const user = await User.create({
      username: `e2e`,
      email: `e2e-${unique}@email.com`,
      password: hashedPassword,
    });

    res.json({
      ...user.toJSON(),
      password: 'Password1$',
    });
  });

  router.delete('/api/test/users/:id', async (req, res) => {
    try {
      if (req.headers['x-test-token'] !== process.env.TEST_TOKEN) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }
      await User.destroy({ where: { id: req.params.id } });
      res.status(204).end();
    } catch (err: unknown) {
      const sequelizeErr = err as { original?: { message?: string }; message?: string };
      console.error('Sequelize error:', err);
      console.error('Original:', sequelizeErr.original);
      res.status(400).json({
        error: sequelizeErr.original?.message ?? sequelizeErr.message,
      });
    }
  });

  router.post('/api/test/games', async (req, res) => {
    if (req.headers['x-test-token'] !== process.env.TEST_TOKEN) {
      res.status(401).end();
      return;
    }

    const unique = crypto.randomUUID();
    const body = req.body as { workId?: number };
    const workerId = Number(body.workId ?? 0);
    const base = workerId * 10_000_000;
    const uniqueId = base + Math.floor(Math.random() * 10_000_000);

    const game = await Game.create({
      id: uniqueId,
      title: `game${unique}`,
      imgUrl: `game${unique}.url`,
      category: `fight`,
    });

    res.status(201).json(game);
  });

  router.delete('/api/test/games/:id', async (req, res) => {
    try {
      if (req.headers['x-test-token'] !== process.env.TEST_TOKEN) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }
      await Game.destroy({ where: { id: req.params.id } });
      res.status(204).end();
    } catch (err: unknown) {
      const sequelizeErr = err as { original?: { message?: string }; message?: string };
      console.error('Sequelize error:', err);
      console.error('Original:', sequelizeErr.original);
      res.status(400).json({
        error: sequelizeErr.original?.message ?? sequelizeErr.message,
      });
    }
  });

  router.post('/api/test/favorites', async (req, res) => {
    if (req.headers['x-test-token'] !== process.env.TEST_TOKEN) {
      res.status(401).end();
      return;
    }

    const body = req.body as { userId: number; gameId: number };

    const favorite = await Favorite.create({
      user_id: body.userId,
      game_id: body.gameId,
    });

    res.status(201).json(favorite);
  });

  router.delete('/api/test/favorites/:id', async (req, res) => {
    try {
      if (req.headers['x-test-token'] !== process.env.TEST_TOKEN) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }
      await Favorite.destroy({ where: { id: req.params.id } });
      res.status(204).end();
    } catch (err: unknown) {
      const sequelizeErr = err as { original?: { message?: string }; message?: string };
      console.error('Sequelize error:', err);
      console.error('Original:', sequelizeErr.original);
      res.status(400).json({
        error: sequelizeErr.original?.message ?? sequelizeErr.message,
      });
    }
  });
}

export default router;
