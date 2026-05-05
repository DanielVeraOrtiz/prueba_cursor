import { User } from '../../db';

let counter = 1;

export function buildUser(overrides: Record<string, unknown> = {}): {
  username: string;
  email: string;
  password: string;
} & Record<string, unknown> {
  return {
    username: `user${counter}`,
    email: `user${counter++}@email.com`,
    password: 'Password1$',
    ...overrides,
  };
}

export async function createUser(overrides: Record<string, unknown> = {}) {
  return User.create(buildUser(overrides));
}

export async function destroyUser(userId: number): Promise<number> {
  return User.destroy({
    where: { id: userId },
  });
}

export async function findUser(userId: number) {
  return User.findByPk(userId);
}
