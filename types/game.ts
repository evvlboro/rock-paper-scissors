export type Move = {
  id: string;
  name: string;
};

export type GameResult = "win" | "lose" | "draw";

export type RoundResult = {
  playerMove: Move;
  computerMove: Move;
  result: GameResult;
};
