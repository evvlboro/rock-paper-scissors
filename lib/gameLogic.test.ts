import { describe, it, expect } from "vitest";
import { getGameResult } from "./gameLogic";
import type { Move } from "@/types/game";

describe("getGameResult", () => {
  const moves: Move[] = [
    { id: "rock", name: "Камень" },
    { id: "scissors", name: "Ножницы" },
    { id: "lizard", name: "Ящерица" },
    { id: "paper", name: "Бумага" },
    { id: "spock", name: "Спок" },
  ];

  it("должен возвращать ничью при одинаковых ходах", () => {
    expect(getGameResult(moves[0], moves[0], moves)).toBe("draw");
  });

  it("Камень должен побеждать Ножницы", () => {
    expect(getGameResult(moves[0], moves[1], moves)).toBe("win");
  });

  it("Камень должен побеждать Ящерицу", () => {
    expect(getGameResult(moves[0], moves[2], moves)).toBe("win");
  });

  it("Камень должен проигрывать Бумаге", () => {
    expect(getGameResult(moves[0], moves[3], moves)).toBe("lose");
  });

  it("Камень должен проигрывать Споку", () => {
    expect(getGameResult(moves[0], moves[4], moves)).toBe("lose");
  });
});
