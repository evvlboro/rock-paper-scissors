import { createHmac, randomBytes, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

import { getRandomMove } from "@/lib/gameLogic";
import { saveRound } from "@/lib/roundStore";
import type { Move } from "@/types/game";

export async function POST(request: Request) {
  const body = await request.json();
  const moves: Move[] = body.moves;

  if (
    !Array.isArray(moves) ||
    moves.length < 3 ||
    moves.length % 2 === 0 ||
    moves.some(
      (move) =>
        !move ||
        typeof move.id !== "string" ||
        typeof move.name !== "string" ||
        !move.id.trim() ||
        !move.name.trim(),
    ) ||
    new Set(moves.map((move) => move.id)).size !== moves.length
  ) {
    return NextResponse.json(
      { error: "Invalid game configuration" },
      { status: 400 },
    );
  }

  const computerMove = getRandomMove(moves);

  const roundId = randomUUID();
  const key = randomBytes(32).toString("hex");
  const nonce = randomBytes(16).toString("hex");

  const message = `${roundId}:${computerMove.id}:${nonce}`;

  const commitment = createHmac("sha256", key).update(message).digest("hex");

  saveRound(roundId, {
    computerMove,
    key,
    nonce,
    moves,
  });

  return NextResponse.json({
    roundId,
    commitment,
  });
}
