import { useState, useCallback } from 'react';
import { Chess, type Color, type PieceSymbol, type Square } from 'chess.js';

export interface GameState {
  board: ({ square: Square; type: PieceSymbol; color: Color } | null)[][];
  turn: Color;
  isCheck: boolean;
  isCheckmate: boolean;
  isDraw: boolean;
  isStalemate: boolean;
  history: string[];
}

export const useChessGame = () => {
  const [game, setGame] = useState(() => {
    const g = new Chess();
    try {
        const saved = localStorage.getItem('chess_game_pgn');
        if (saved) g.loadPgn(saved);
    } catch (e) {
        console.error("Failed to load saved game", e);
    }
    return g;
  });

  const [gameState, setGameState] = useState<GameState>({
    board: game.board(),
    turn: game.turn(),
    isCheck: game.inCheck(),
    isCheckmate: game.isCheckmate(),
    isDraw: game.isDraw(),
    isStalemate: game.isStalemate(),
    history: game.history(),
  });

  const updateGameState = useCallback(() => {
    setGameState({
      board: game.board(),
      turn: game.turn(),
      isCheck: game.inCheck(),
      isCheckmate: game.isCheckmate(),
      isDraw: game.isDraw(),
      isStalemate: game.isStalemate(),
      history: game.history(),
    });
    localStorage.setItem('chess_game_pgn', game.pgn());
  }, [game]);

  const resetGame = useCallback(() => {
    const newGame = new Chess();
    setGame(newGame);
    updateGameState();
  }, [updateGameState]);

  const makeMove = useCallback((move: string | { from: string; to: string; promotion?: string }) => {
    try {
      const result = game.move(move);
      if (result) {
        updateGameState();
        return result;
      }
    } catch (e) {
      return null;
    }
    return null;
  }, [game, updateGameState]);

  return {
    game,
    gameState,
    makeMove,
    resetGame,
    updateGameState,
  };
};
