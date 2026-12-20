import type { Move } from "@/types/game";

type Round = {
  computerMove: Move;
  key: string;
  nonce: string;
  moves: Move[];
};

const rounds = new Map<string, Round>();

export function saveRound(roundId: string, round: Round) {
  rounds.set(roundId, round);
}

export function getRound(roundId: string) {
  return rounds.get(roundId);
}

export function deleteRound(roundId: string) {
  rounds.delete(roundId);
}
