export type Position = {
  x: number;
  y: number;
};

export type Question = {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

export type EntityType = 'wall' | 'empty' | 'pellet' | 'cherry';

export type Ghost = {
  id: number;
  pos: Position;
  color: string;
  dir: Position; // Current direction vector
};

export enum GameStatus {
  MENU,
  PLAYING,
  PAUSED_FOR_QUESTION,
  GAME_OVER,
  VICTORY,
}

export const DIRECTIONS = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
  STOP: { x: 0, y: 0 },
};