"use client";

import { useState } from "react";
import type { GameResult, Move } from "@/types/game";
import { calculateCommitment } from "@/lib/verifyCommitment";
import GameSettings from "@/components/GameSettings";

const initialMoves: Move[] = [
  { id: "rock", name: "Камень" },
  { id: "scissors", name: "Ножницы" },
  { id: "paper", name: "Бумага" },
];

type CopyButtonProps = {
  value: string;
  label: string;
};

function CopyButton({ value, label }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setError(false);
    } catch {
      setError(true);
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={
        error
          ? "Не удалось скопировать"
          : copied
            ? "Скопировано!"
            : `Скопировать: ${label}`
      }
      aria-label={`Скопировать: ${label}`}
      className="ml-2 inline-flex shrink-0 items-center justify-center rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-700 hover:text-white"
    >
      {copied ? (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20 6 9 17l-5-5" />
        </svg>
      ) : (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="8" y="8" width="13" height="13" rx="2" />
          <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
        </svg>
      )}
    </button>
  );
}

type VerificationFieldProps = {
  label: string;
  value: string;
};

function VerificationField({ label, value }: VerificationFieldProps) {
  return (
    <div>
      <p className="mb-1 text-slate-400">{label}</p>
      <div className="flex items-start">
        <code className="min-w-0 flex-1 break-all text-slate-200">{value}</code>
        <CopyButton value={value} label={label} />
      </div>
    </div>
  );
}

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
  const [isVerificationOpen, setIsVerificationOpen] = useState(false);

  const [verificationData, setVerificationData] = useState<{
    key: string;
    nonce: string;
    calculatedCommitment: string;
  } | null>(null);

  const verificationMessage =
    roundId && computerMove && verificationData
      ? `${roundId}:${computerMove.id}:${verificationData.nonce}`
      : "";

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
      setVerificationData(null);
      setIsVerificationOpen(false);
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

      const calculatedCommitment = await calculateCommitment(
        roundId,
        data.computerMove.id,
        data.key,
        data.nonce,
      );

      const verified = calculatedCommitment === commitment;

      setVerificationData({
        key: data.key,
        nonce: data.nonce,
        calculatedCommitment,
      });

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
    setVerificationData(null);
    setIsVerificationOpen(false);
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-slate-950 px-4 py-8 text-white">
      {isSettingsOpen ? (
        <GameSettings
          initialMoves={moves}
          onClose={() => setIsSettingsOpen(false)}
          onSave={handleSaveSettings}
        />
      ) : (
        <>
          <h1 className="text-center text-3xl font-bold">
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
                : "Проверка HMAC не пройдена! Подписи не совпадают."}
            </p>
          )}

          {isVerified !== null && verificationData && (
            <div className="mt-6 w-full max-w-2xl">
              <button
                onClick={() => setIsVerificationOpen((prev) => !prev)}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 font-semibold text-slate-200 transition-colors hover:bg-slate-700"
              >
                {isVerificationOpen
                  ? "Скрыть данные проверки"
                  : "Показать данные проверки"}
              </button>

              {isVerificationOpen && (
                <div className="mt-4 rounded-xl border border-slate-700 bg-slate-900 p-5 text-left">
                  <h3 className="mb-4 text-lg font-semibold text-white">
                    Самостоятельная проверка честности
                  </h3>

                  <div className="space-y-4 break-all text-sm">
                    <VerificationField label="Round ID" value={roundId!} />

                    <VerificationField
                      label="Ход компьютера (ID)"
                      value={computerMove!.id}
                    />

                    <VerificationField
                      label="Nonce"
                      value={verificationData.nonce}
                    />

                    <VerificationField
                      label="Секретный ключ"
                      value={verificationData.key}
                    />

                    <VerificationField
                      label="Строка для вычисления HMAC"
                      value={verificationMessage}
                    />

                    <div>
                      <p className="mb-1 text-slate-400">
                        Исходная подпись (получена до выбора игрока)
                      </p>
                      <code className="text-slate-200">{commitment}</code>
                    </div>

                    <div>
                      <p className="mb-1 text-slate-400">Вычисленная подпись</p>
                      <code className="text-slate-200">
                        {verificationData.calculatedCommitment}
                      </code>
                    </div>

                    <div>
                      <p className="mb-1 text-slate-400">Результат проверки</p>
                      <span
                        className={
                          isVerified ? "text-green-400" : "text-red-400"
                        }
                      >
                        {isVerified
                          ? "Подписи совпадают"
                          : "Подписи не совпадают"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-slate-700 pt-5">
                    <h4 className="mb-3 font-semibold text-white">
                      Как проверить самостоятельно?
                    </h4>

                    <ol className="list-inside list-decimal space-y-2 text-sm text-slate-300">
                      <li>
                        Скопируй строку для вычисления HMAC и секретный ключ
                        кнопками рядом с соответствующими значениями.
                      </li>
                      <li>
                        Открой{" "}
                        <a
                          href="https://gchq.github.io/CyberChef/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-violet-400 underline hover:text-violet-300"
                        >
                          CyberChef
                        </a>
                        .
                      </li>
                      <li>В поле Input вставь строку для вычисления HMAC.</li>
                      <li>Добавь операцию HMAC и выбери алгоритм SHA-256.</li>
                      <li>
                        В поле Key вставь значение секретного ключа и его формат
                        установи на UTF8.
                      </li>
                      <li>
                        Установи формат вывода Hex и сравни результат с HMAC
                        компьютера.
                      </li>
                    </ol>

                    <p className="mt-4 text-sm text-slate-400">
                      Если подписи полностью совпадают, значит компьютер не
                      изменил свой ход после публикации первоначальной подписи.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </main>
  );
}
