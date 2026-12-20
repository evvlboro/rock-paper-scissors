"use client";

import { useState } from "react";
import type { GameResult, Move } from "@/types/game";
import { verifyCommitment } from "@/lib/verifyCommitment";
import GameSettings from "@/components/GameSettings";

const initialMoves: Move[] = [
  { id: "rock", name: "Камень" },
  { id: "scissors", name: "Ножницы" },
  { id: "paper", name: "Бумага" },
];

export default function Game() {
  const [moves, setMoves] = useState<Move[]>(initialMoves);
  const [selectedMove, setSelectedMove] = useState<Move | null>(null);
  const [roundId, setRoundId] = useState<string | null>(null);
  const [commitment, setCommitment] = useState<string | null>(null);
  const [computerMove, setComputerMove] = useState<Move | null>(null);
  const [gameResult, setGameResult] = useState<GameResult | null>(null);
  const [isVerified, setIsVerified] = useState<boolean | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  async function handleStartRound() {
    if (isSettingsOpen || isLoading) return;

    setIsLoading(true);

    try {
      const response = await fetch("/api/game/start", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ moves }),
      });

      if (!response.ok) {
        throw new Error("Не удалось начать раунд");
      }

      const data = await response.json();

      setRoundId(data.roundId);
      setCommitment(data.commitment);
      setSelectedMove(null);
      setComputerMove(null);
      setGameResult(null);
      setIsVerified(null);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleMoveSelect(move: Move) {
    if (!roundId || selectedMove || isLoading || isSettingsOpen) {
      return;
    }

    setSelectedMove(move);
    setIsLoading(true);

    try {
      const response = await fetch("/api/game/play", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          roundId,
          playerMoveId: move.id,
        }),
      });

      if (!response.ok) {
        throw new Error("Не удалось завершить раунд");
      }

      const data = await response.json();

      setComputerMove(data.computerMove);
      setGameResult(data.result);

      const verified = await verifyCommitment(
        roundId,
        data.computerMove.id,
        data.key,
        data.nonce,
        commitment!,
      );

      setIsVerified(verified);
    } finally {
      setIsLoading(false);
    }
  }

  function handleSaveSettings(newMoves: Move[]) {
    setMoves(newMoves);
    setIsSettingsOpen(false);

    setRoundId(null);
    setCommitment(null);
    setSelectedMove(null);
    setComputerMove(null);
    setGameResult(null);
    setIsVerified(null);
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-slate-950 text-white">
      {isSettingsOpen ? (
        <GameSettings
          initialMoves={moves}
          onClose={() => setIsSettingsOpen(false)}
          onSave={handleSaveSettings}
        />
      ) : (
        <>
          <h1 className="text-3xl font-bold">
            Игра &quot;Камень, ножницы, бумага&quot;
          </h1>

          <button
            onClick={() => setIsSettingsOpen(true)}
            className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm text-slate-300 transition-colors hover:text-white"
          >
            Настройки
          </button>

          <button
            onClick={handleStartRound}
            disabled={isLoading}
            className="rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? "Загрузка..." : "Начать раунд"}
          </button>

          {roundId && (
            <div className="flex flex-wrap justify-center gap-4">
              {moves.map((move) => (
                <button
                  key={move.id}
                  onClick={() => handleMoveSelect(move)}
                  disabled={selectedMove !== null || isLoading}
                  className="rounded-xl border border-slate-700 bg-slate-800 px-8 py-4 text-lg font-semibold text-white shadow-lg shadow-black/20 transition-all duration-200 hover:-translate-y-1 hover:bg-slate-700 hover:shadow-violet-500/10 active:translate-y-0 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {move.name}
                </button>
              ))}
            </div>
          )}

          {commitment && (
            <div className="max-w-xl break-all rounded-xl border border-slate-700 bg-slate-800 p-4">
              <p className="mb-2 text-sm text-slate-400">HMAC компьютера:</p>
              <code className="text-sm text-violet-300">{commitment}</code>
            </div>
          )}

          {selectedMove && (
            <p className="text-lg">
              Ты выбрал: <strong>{selectedMove.name}</strong>
            </p>
          )}

          {computerMove && gameResult && (
            <div className="text-center">
              <p className="text-lg">
                Компьютер выбрал: <strong>{computerMove.name}</strong>
              </p>

              <p className="mt-4 text-2xl font-bold text-violet-400">
                {gameResult === "win" && "Ты победил!"}
                {gameResult === "lose" && "Ты проиграл!"}
                {gameResult === "draw" && "Ничья!"}
              </p>
            </div>
          )}

          {isVerified !== null && (
            <p
              className={
                isVerified ? "mt-4 text-green-400" : "mt-4 text-red-400"
              }
            >
              {isVerified
                ? "Честность компьютера подтверждена! Проверка HMAC пройдена."
                : "Компьютер сжулничал! Проверка HMAC не пройдена."}
            </p>
          )}
        </>
      )}
    </main>
  );
}
