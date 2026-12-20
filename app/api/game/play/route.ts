import { NextResponse } from "next/server";

import { deleteRound, getRound } from "@/lib/roundStore";
import { getGameResult } from "@/lib/gameLogic";

export async function POST(request: Request) {
  const body = await request.json();

  const { roundId, playerMoveId } = body;

  if (typeof roundId !== "string" || typeof playerMoveId !== "string") {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const round = getRound(roundId);

  if (!round) {
    return NextResponse.json({ error: "Round not found" }, { status: 404 });
  }

  const playerMove = round.moves.find((move) => move.id === playerMoveId);

  if (!playerMove) {
    return NextResponse.json({ error: "Invalid player move" }, { status: 400 });
  }

  deleteRound(roundId);

  const result = getGameResult(playerMove, round.computerMove, round.moves);

  return NextResponse.json({
    playerMove,
    computerMove: round.computerMove,
    result,
    key: round.key,
    nonce: round.nonce,
  });
}
