import { Router } from 'express';
import { User } from '../db';
import { requireAdmin } from '../lib/auth/jwt';

const router = Router();

router.get('/', requireAdmin, async (_req, res) => {
  try {
    const users = await User.findAll();
    res.status(200).json(users);
  } catch (err) {
    res.status(400).json(err);
  }
});

router.get('/auth/me', async (req, res) => {
  const sub = req.user?.sub;
  if (!sub) {
    res.status(400).type('text/plain').send('No user finded');
    return;
  }

  const user = await User.findOne({ where: { id: sub } });

  if (!user) {
    res.status(400).type('text/plain').send('No user finded');
    return;
  }

  res.status(200).json({
    user,
    id: sub,
    scope: req.user?.scope,
  });
});

router.get('/:id', requireAdmin, async (req, res) => {
  try {
    const user = await User.findOne({ where: { id: req.params.id } });
    res.status(200).json(user);
  } catch (err) {
    res.status(400).json(err);
  }
});

export default router;
