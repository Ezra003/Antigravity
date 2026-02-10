import { useState } from 'react';
import { useChessGame } from './hooks/useChessGame';
import { Board } from './components/Board';
import { useAI, type Difficulty } from './hooks/useAI';

function App() {
  const { game, gameState, makeMove, resetGame, updateGameState } = useChessGame();
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [playVsAI, setPlayVsAI] = useState(true);
  const [playerColor, setPlayerColor] = useState<'w' | 'b'>('w');

  const { isThinking } = useAI(
    game,
    updateGameState,
    playerColor === 'w' ? 'b' : 'w', // AI is opposite color
    difficulty,
    () => {
        // Optional: play sound
    }
  );
  
  // If playing vs AI, only allow moves if it's player's turn
  const canMove = !playVsAI || game.turn() === playerColor;

  const handleMove = (move: { from: string; to: string; promotion?: string }) => {
    if (playVsAI && !canMove) return;
    
    // Default to queen promotion
    makeMove({ ...move, promotion: 'q' });
  };

  return (
    <div className="w-full min-h-screen bg-stone-900 text-stone-100 flex flex-col items-center justify-center p-4">
      <h1 className="text-3xl font-bold mb-8">Offline Chess</h1>
      
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <div className="relative">
            <Board 
                game={game}
                board={gameState.board} 
                onMove={handleMove}
                checkSquare={gameState.isCheck ? 
                    gameState.board.flat().find(p => p?.type === 'k' && p.color === gameState.turn)?.square ?? null
                    : null
                }
                lastMove={gameState.history.length > 0 ? null : null}
            />
            {isThinking && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded z-10">
                    <div className="text-white font-bold animate-pulse">AI Thinking...</div>
                </div>
            )}
        </div>
        
        <div className="flex flex-col gap-4 w-full lg:w-64 bg-stone-800 p-4 rounded-lg">
            <h2 className="text-xl font-semibold">Status</h2>
            <div className="p-2 bg-stone-700 rounded">
                {gameState.isCheckmate ? `Checkmate! ${gameState.turn === 'w' ? 'Black' : 'White'} wins.` :
                 gameState.isStalemate ? 'Stalemate!' :
                 gameState.isDraw ? 'Draw!' :
                 gameState.isCheck ? 'Check!' :
                 `${gameState.turn === 'w' ? 'White' : 'Black'}'s Turn`}
            </div>

            <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2">
                    <input 
                        type="checkbox" 
                        checked={playVsAI} 
                        onChange={(e) => setPlayVsAI(e.target.checked)}
                        className="rounded bg-stone-700"
                    />
                    Play vs AI
                </label>
                
                {playVsAI && (
                    <>
                        <div className="flex flex-col gap-1">
                            <span className="text-sm text-stone-400">Difficulty</span>
                            <select 
                                value={difficulty} 
                                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                                className="bg-stone-700 rounded p-1"
                            >
                                <option value="Easy">Easy</option>
                                <option value="Medium">Medium</option>
                                <option value="Hard">Hard</option>
                            </select>
                        </div>
                         <div className="flex flex-col gap-1">
                            <span className="text-sm text-stone-400">You play as</span>
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => setPlayerColor('w')}
                                    className={`px-2 py-1 rounded ${playerColor === 'w' ? 'bg-blue-600' : 'bg-stone-700'}`}
                                >
                                    White
                                </button>
                                <button 
                                    onClick={() => setPlayerColor('b')}
                                    className={`px-2 py-1 rounded ${playerColor === 'b' ? 'bg-blue-600' : 'bg-stone-700'}`}
                                >
                                    Black
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>
            
            <button 
                onClick={() => resetGame()}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded font-medium transition-colors"
            >
                New Game
            </button>
            
            <div className="mt-4">
                <h3 className="font-semibold mb-2">History</h3>
                <div className="h-48 overflow-y-auto bg-stone-700 rounded p-2 text-sm font-mono">
                    <div className="grid grid-cols-[3rem_1fr_1fr] gap-1">
                        {gameState.history.reduce((result: React.ReactNode[], move, index) => {
                            if (index % 2 === 0) {
                                result.push(
                                    <div key={index} className="contents">
                                        <span className="text-stone-400">{Math.floor(index / 2) + 1}.</span>
                                        <span>{move}</span>
                                        {gameState.history[index + 1] ? <span>{gameState.history[index + 1]}</span> : <span></span>}
                                    </div>
                                );
                            }
                            return result;
                        }, [])}
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}

export default App;
