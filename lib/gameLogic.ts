import { Move, GameResult } from "@/types/game";

export function getGameResult(
  playerMove: Move,
  computerMove: Move,
  moves: Move[],
): GameResult {
  const playerIndex = moves.findIndex((move) => move.id === playerMove.id);

  const computerIndex = moves.findIndex((move) => move.id === computerMove.id);

  if (playerIndex === -1 || computerIndex === -1) {
    throw new Error("Move not found in game configuration");
  }

  if (playerIndex === computerIndex) {
    return "draw";
  }

  const totalMoves = moves.length;
  const winningRange = (totalMoves - 1) / 2;

  const distance = (computerIndex - playerIndex + totalMoves) % totalMoves;

  return distance <= winningRange ? "win" : "lose";
}

export function getRandomMove(moves: Move[]): Move {
  const randomIndex = Math.floor(Math.random() * moves.length);

  return moves[randomIndex];
}
