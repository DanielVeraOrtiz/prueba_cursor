import path from 'node:path';
import type { Sequelize, Model, ModelStatic } from 'sequelize';

interface UserAttributes {
  id: number;
  username: string;
  email: string;
  password: string;
}

interface GameAttributes {
  id: number;
  title: string;
  category: string;
  imgUrl: string;
}

interface FavoriteAttributes {
  id: number;
  user_id: number;
  game_id: number;
}

type TypedInstance<T extends object> = Model<T, Partial<T>> & T;
type TypedModel<T extends object> = ModelStatic<TypedInstance<T>>;

const bundle = require(path.join(__dirname, 'models', 'index.js')) as {
  sequelize: Sequelize;
  User: TypedModel<UserAttributes>;
  Game: TypedModel<GameAttributes>;
  Favorite: TypedModel<FavoriteAttributes>;
};

export const sequelize = bundle.sequelize;
export const User = bundle.User;
export const Game = bundle.Game;
export const Favorite = bundle.Favorite;
