import { Router } from 'express';
import { Favorite, Game } from '../db';

const router = Router();

router.get('/me', async (req, res) => {
  try {
    const sub = req.user?.sub;
    if (!sub) {
      res.status(400).type('text/plain').send('Favorites not found');
      return;
    }

    const userFavorites = await Favorite.findAll({
      where: { user_id: sub },
      include: { model: Game, as: 'game' },
    });

    if (userFavorites.length === 0) {
      res.status(400).type('text/plain').send('Favorites not found');
      return;
    }

    res.status(200).json(userFavorites);
  } catch (err) {
    res.status(400).json(err);
  }
});

router.get('/:gameid', async (req, res) => {
  try {
    const sub = req.user?.sub;
    if (!sub) {
      res.status(400).json({ message: 'Unauthorized' });
      return;
    }

    const favorite = await Favorite.findOne({
      where: {
        user_id: sub,
        game_id: req.params.gameid,
      },
    });

    if (!favorite) {
      const err = Object.assign(new Error('Favorite not found'), { status: 404 });
      throw err;
    }

    res.status(200).json(favorite);
  } catch (error: unknown) {
    res.status(400).json(error);
  }
});

router.post('/', async (req, res) => {
  try {
    const body = req.body as {
      game_id: number;
      title?: string;
      category?: string;
      imgUrl?: string;
      user_id: number;
    };

    await Game.findOrCreate({
      where: { id: body.game_id },
      defaults: {
        id: body.game_id,
        title: body.title,
        category: body.category,
        imgUrl: body.imgUrl,
      },
    });

    const favorite = await Favorite.create({
      game_id: body.game_id,
      user_id: body.user_id,
    });

    res.status(200).json(favorite);
  } catch (err) {
    res.status(400).json(err);
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const sub = req.user?.sub;
    if (!sub) {
      res.status(500).json({ error: 'Internal server error' });
      return;
    }

    const deletedCount = await Favorite.destroy({
      where: {
        game_id: req.params.id,
        user_id: sub,
      },
    });

    if (deletedCount === 0) {
      res.status(404).json({ error: 'Favorite not found' });
      return;
    }

    res.status(200).json(deletedCount);
  } catch {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
