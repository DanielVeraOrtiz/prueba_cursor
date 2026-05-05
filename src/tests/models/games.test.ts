import { ValidationError, UniqueConstraintError } from 'sequelize';
import { createUser, findUser } from '../factories/user.factory';
import { createGame, destroyGame } from '../factories/game.factory';
import { createFavorite } from '../factories/favorite.factory';
import { resetDatabase, closeDatabase } from '../helpers/db';

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await closeDatabase();
});

describe('testear la creacion correcta de un videojuego y que falle cuando falte un dato', () => {
  test('crear un juego valido', async () => {
    const game = await createGame();
    expect(game.title).toBeDefined();
  });

  test('error por faltar el title', async () => {
    await expect(createGame({ title: null })).rejects.toThrow(ValidationError);
  });

  test('error por faltar el imgUrl', async () => {
    await expect(createGame({ imgUrl: null })).rejects.toThrow(ValidationError);
  });

  test('error por faltar category', async () => {
    await expect(createGame({ category: null })).rejects.toThrow(ValidationError);
  });

  test('error por falta de id, dado que este se coloca no es autoincrement', async () => {
    await expect(createGame({ id: null })).rejects.toThrow(ValidationError);
  });
});

describe('probar que no deja guardar dos juegos con el mismo id', () => {
  test('error al crear dos juegos con el mismo id', async () => {
    const game = await createGame({ id: 1 });
    expect(game.title).toBeDefined();
    await expect(createGame({ id: 1 })).rejects.toThrow(UniqueConstraintError);
  });
});

describe('comportamiento no esperado de borrado en cascada', () => {
  test('borrar un juego No borra usuarios', async () => {
    const user = await createUser();
    const game = await createGame();

    await createFavorite(user.id, game.id);

    await destroyGame(game.id);

    await expect(findUser(user.id)).resolves.not.toBeNull();
  });
});
