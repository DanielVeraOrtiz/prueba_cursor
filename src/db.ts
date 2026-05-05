import path from 'node:path';
import type { Sequelize } from 'sequelize';
import type { Model, ModelStatic } from 'sequelize';

type AnyModel = ModelStatic<Model>;

// Sequelize CLI keeps `models/index.js`; load it explicitly for TS entrypoints.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const bundle = require(path.join(__dirname, 'models', 'index.js')) as {
  sequelize: Sequelize;
  User: AnyModel;
  Game: AnyModel;
  Favorite: AnyModel;
};

export const sequelize = bundle.sequelize;
export const User = bundle.User;
export const Game = bundle.Game;
export const Favorite = bundle.Favorite;
