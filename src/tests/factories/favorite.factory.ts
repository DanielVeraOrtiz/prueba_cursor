import { Favorite } from '../../db';

export async function createFavorite(userId: number, gameId: number) {
  return Favorite.create({
    user_id: userId,
    game_id: gameId,
  });
}

export async function destroyFavorite(favoriteId: number): Promise<number> {
  return Favorite.destroy({
    where: { id: favoriteId },
  });
}

export async function findFavorite(favoriteId: number) {
  return Favorite.findByPk(favoriteId);
}
