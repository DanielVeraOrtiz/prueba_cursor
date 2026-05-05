import { Game } from '../../db';

let counter = 1;

export function buildGame(overrides: Record<string, unknown> = {}): {
  id: number;
  title: string;
  imgUrl: string;
  category: string;
} & Record<string, unknown> {
  return {
    id: counter,
    title: `game${counter}`,
    imgUrl: `game${counter++}.url`,
    category: `fight`,
    ...overrides,
  };
}

export async function createGame(overrides: Record<string, unknown> = {}) {
  return Game.create(buildGame(overrides));
}

export async function destroyGame(gameId: number): Promise<number> {
  return Game.destroy({
    where: { id: gameId },
  });
}

export async function findGame(gameId: number) {
  return Game.findByPk(gameId);
}
