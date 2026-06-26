import type { Optional } from "sequelize";
import type { JwtPayload } from "jsonwebtoken";
import type { Request } from "express";

export interface UserAttributes {
  user_id: number;
  username: string;
  email: string;
  password: string;
  intra_auth: boolean;

  loses: number;
  wins: number;
  level: number;
  points: number;
  rank: number;

  l_loses: number;
  l_wins: number;
  l_level: number;
  l_points: number;
  l_rank: number;

  t_loses: number;
  t_wins: number;
  t_level: number;
  t_points: number;
  t_rank: number;
  img?: string;
  banner?: string;
}

export interface UserCreationAttributes
  extends Optional<UserAttributes, "user_id" | "intra_auth" | "img" | "banner" | "loses" | "wins" | "level" | "points" | "rank" | "l_loses" | "l_wins" | "l_level" | "l_points" | "l_rank" | "t_loses" | "t_wins" | "t_level" | "t_points" | "t_rank"> {}

export interface GameAttributes {
  game_id: number;
  player1_id: number | null;
  player2_id: number | null;
  player3_id: number | null;
  game_type: string;
  winner_id: number | null;
  current_players: number;
  created_at: Date;
}

export interface GameCreationAttributes
  extends Optional<GameAttributes, "game_id" | "player2_id" | "player3_id" | "winner_id"> {}

export interface UserPayload extends JwtPayload {
  user_id: number;
  username: string;
  avatar: string;
}

export interface AuthRequest extends Request {
  user?: UserPayload | string;
}