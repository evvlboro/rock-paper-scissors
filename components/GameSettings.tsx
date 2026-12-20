"use client";

import { useState } from "react";

import { MOVE_NAMES } from "@/constants/moveNames";
import type { Move } from "@/types/game";

type GameSettingsProps = {
  initialMoves: Move[];
  onSave: (moves: Move[]) => void;
  onClose: () => void;
};

export default function GameSettings({
  initialMoves,
  onSave,
  onClose,
}: GameSettingsProps) {
  const [moves, setMoves] = useState<Move[]>(initialMoves);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  function addMove() {
    const availableNames = MOVE_NAMES.filter(
      (name) => !moves.some((move) => move.name === name),
    );

    const name =
      availableNames[Math.floor(Math.random() * availableNames.length)] ??
      `Ход ${moves.length + 1}`;

    setMoves([
      ...moves,
      {
        id: crypto.randomUUID(),
        name,
      },
    ]);
  }

  function renameMove(id: string, name: string) {
    setMoves(moves.map((move) => (move.id === id ? { ...move, name } : move)));
  }

  function deleteMove(id: string) {
    setMoves(moves.filter((move) => move.id !== id));
  }

  function handleDrop(targetId: string) {
    if (!draggedId || draggedId === targetId) return;

    const updatedMoves = [...moves];

    const draggedIndex = updatedMoves.findIndex(
      (move) => move.id === draggedId,
    );

    const targetIndex = updatedMoves.findIndex((move) => move.id === targetId);

    const [draggedMove] = updatedMoves.splice(draggedIndex, 1);

    updatedMoves.splice(targetIndex, 0, draggedMove);

    setMoves(updatedMoves);
    setDraggedId(null);
  }

  const winningRange = (moves.length - 1) / 2;

  function getWinningMoves(index: number) {
    return Array.from({ length: winningRange }, (_, i) => {
      return moves[(index + i + 1) % moves.length];
    });
  }

  const isValid =
    moves.length >= 3 &&
    moves.length % 2 !== 0 &&
    moves.every((move) => move.name.trim().length > 0);

  return (
    <div className="w-full max-w-xl rounded-2xl border border-slate-700 bg-slate-900 p-6">
      <h2 className="mb-2 text-2xl font-bold text-white">Настройки игры</h2>

      <p className="mb-6 text-sm text-slate-400">
        Перетаскивай ходы, чтобы изменить их порядок.
      </p>

      <div className="flex flex-col gap-3">
        {moves.map((move, index) => (
          <div
            key={move.id}
            draggable
            onDragStart={() => setDraggedId(move.id)}
            onDragOver={(event) => event.preventDefault()}
            onDrop={() => handleDrop(move.id)}
            onDragEnd={() => setDraggedId(null)}
            className="rounded-xl border border-slate-700 bg-slate-800 p-3"
          >
            <div className="flex items-center gap-3">
              <span className="cursor-grab text-slate-500">☰</span>

              <input
                value={move.name}
                onChange={(event) => renameMove(move.id, event.target.value)}
                className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-violet-500"
              />

              <button
                onClick={() => deleteMove(move.id)}
                className="rounded-lg px-3 py-2 text-red-400 hover:bg-red-500/10"
                aria-label={`Удалить ${move.name}`}
              >
                ✕
              </button>
            </div>

            <p className="mt-2 text-sm text-emerald-400">
              Побеждает:{" "}
              {getWinningMoves(index)
                .map((winningMove) => winningMove.name)
                .join(", ")}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          onClick={addMove}
          className="rounded-lg border border-violet-500 px-4 py-2 text-violet-300 hover:bg-violet-500/10"
        >
          + Добавить ход
        </button>

        <span className="self-center text-sm text-slate-400">
          Всего ходов: {moves.length}
        </span>
      </div>

      {!isValid && (
        <p className="mt-4 text-sm text-red-400">
          Нужно минимум 3 хода, обязательно нечётное количество. Названия не
          должны быть пустыми.
        </p>
      )}

      <div className="mt-6 flex justify-end gap-3">
        <button
          onClick={onClose}
          className="rounded-lg px-4 py-2 text-slate-300 hover:bg-slate-800"
        >
          Отмена
        </button>

        <button
          disabled={!isValid}
          onClick={() => onSave(moves)}
          className="rounded-lg bg-violet-600 px-5 py-2 font-semibold text-white hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Сохранить
        </button>
      </div>
    </div>
  );
}
