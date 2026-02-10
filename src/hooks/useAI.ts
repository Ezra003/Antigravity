import { useEffect, useRef, useState, useCallback } from 'react';
import { Chess, type Color } from 'chess.js';
import AIWorker from '../engine/ai.worker?worker';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

const DEPTHS: Record<Difficulty, number> = {
  Easy: 1,
  Medium: 2, // 3 might be too slow for pure JS depending on optimization
  Hard: 3,
};

export const useAI = (
  game: Chess, 
  updateGame: () => void, 
  playerColor: Color = 'w',
  difficulty: Difficulty = 'Medium',
  onMove?: (from: string, to: string) => void
) => {
  const workerRef = useRef<Worker | null>(null);
  const [isThinking, setIsThinking] = useState(false);

  useEffect(() => {
    workerRef.current = new AIWorker();
    
    workerRef.current.onmessage = (e) => {
      const bestMoveSan = e.data;
      if (bestMoveSan) {
        try {
            // We need to make the move in the main thread game instance
            const move = game.move(bestMoveSan);
            if (move) {
                updateGame();
                if (onMove) onMove(move.from, move.to);
            }
        } catch (err) {
            console.error("AI tried invalid move:", bestMoveSan, err);
        }
      }
      setIsThinking(false);
    };

    return () => {
      workerRef.current?.terminate();
    };
  }, [game, updateGame, onMove]);

  const makeAIMove = useCallback(() => {
    if (game.isGameOver() || game.turn() === playerColor || isThinking) return;

    setIsThinking(true);
    workerRef.current?.postMessage({
      fen: game.fen(),
      depth: DEPTHS[difficulty],
      color: game.turn(), // AI plays current turn
    });
  }, [game, difficulty, playerColor, isThinking]);

  // Auto-trigger AI if it's AI's turn
  useEffect(() => {
    if (game.turn() !== playerColor && !game.isGameOver()) {
        // Small delay for UX
        const timer = setTimeout(() => {
            makeAIMove();
        }, 500);
        return () => clearTimeout(timer);
    }
  }, [game.turn(), playerColor, game.fen(), makeAIMove]); // game.fen() to trigger on move updates

  return { isThinking };
};
