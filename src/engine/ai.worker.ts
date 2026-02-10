
import { Chess } from 'chess.js';
import { evaluateBoard } from './eval';

self.onmessage = (e: MessageEvent) => {
    const { fen, depth, color } = e.data;
    const game = new Chess(fen);
    
    const result = minimaxRoot(game, depth, color === 'w');
    
    self.postMessage(result);
};

function minimaxRoot(game: Chess, depth: number, isMaximizingPlayer: boolean) {
    const newGameMoves = game.moves();
    let bestMove = null;
    let bestValue = isMaximizingPlayer ? -Infinity : Infinity;
    
    // Sort moves for better pruning (optional, random for now to avoid predictability)
    // newGameMoves.sort(() => Math.random() - 0.5);
    // Simple improvement: capture moves first?
    // For now, random shuffle to avoid same game every time.
    newGameMoves.sort(() => Math.random() - 0.5);

    for (const move of newGameMoves) {
        game.move(move);
        const value = minimax(game, depth - 1, -Infinity, Infinity, !isMaximizingPlayer);
        game.undo();
        
        if (isMaximizingPlayer) {
            if (value > bestValue) {
                bestValue = value;
                bestMove = move;
            }
        } else {
            if (value < bestValue) {
                bestValue = value;
                bestMove = move;
            }
        }
    }
    
    return bestMove;
}

function minimax(game: Chess, depth: number, alpha: number, beta: number, isMaximizingPlayer: boolean): number {
    if (depth === 0) {
        return evaluateBoard(game);
    }
    
    const newGameMoves = game.moves();
    
    if (newGameMoves.length === 0) {
        if (game.isCheckmate()) {
            return isMaximizingPlayer ? -99999 : 99999;
        }
        return 0; // Stalemate/Draw
    }
    
    if (isMaximizingPlayer) {
        let bestValue = -Infinity;
        for (const move of newGameMoves) {
            game.move(move);
            const value = minimax(game, depth - 1, alpha, beta, false);
            game.undo();
            bestValue = Math.max(bestValue, value);
            alpha = Math.max(alpha, bestValue);
            if (beta <= alpha) {
                break;
            }
        }
        return bestValue;
    } else {
        let bestValue = Infinity;
        for (const move of newGameMoves) {
            game.move(move);
            const value = minimax(game, depth - 1, alpha, beta, true);
            game.undo();
            bestValue = Math.min(bestValue, value);
            beta = Math.min(beta, bestValue);
            if (beta <= alpha) {
                break;
            }
        }
        return bestValue;
    }
}
