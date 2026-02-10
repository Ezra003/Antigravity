import React, { useState } from 'react';
import { DndContext, DragOverlay, useSensor, useSensors, MouseSensor, TouchSensor } from '@dnd-kit/core';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { Chess, type Square as SquareType } from 'chess.js';
import { Square } from './Square';
import { Piece } from './Piece';

interface BoardProps {
  game: Chess;
  board: ({ square: SquareType; type: import('chess.js').PieceSymbol; color: import('chess.js').Color } | null)[][];
  onMove: (move: { from: string; to: string; promotion?: string }) => void;
  validMoves?: string[]; // Simplified for now
  lastMove?: { from: string; to: string } | null;
  checkSquare?: string | null;
}

export const Board: React.FC<BoardProps> = ({ game, board, onMove, lastMove, checkSquare }) => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(MouseSensor),
    useSensor(TouchSensor)
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
    // Extract square from ID "piece-e2" -> "e2"
    const square = (event.active.id as string).replace('piece-', '');
    setSelectedSquare(square);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    setSelectedSquare(null);

    if (active && over) {
        const from = (active.id as string).replace('piece-', '');
        const to = over.id as string;
        
        if (from !== to) {
            onMove({ from, to });
        }
    }
  };

  const activePiece = activeId ? (() => {
      const square = activeId.replace('piece-', '');
      // We need to find the piece at this square from the board prop
      // Since 'board' is a 2D array, we can flatten or look it up via game.get() if available, 
      // but 'game' prop might not be updated yet in the middle of render if we use it directly?
      // Actually 'game.get(square)' works.
      const p = game.get(square as SquareType);
      return p ? { type: p.type, color: p.color } : null;
  })() : null;

  // Helper to check valid moves for highlighting
  const getValidMoves = (square: string) => {
      return game.moves({ square: square as SquareType, verbose: true }).map(m => m.to);
  };

  const validTargetSquares = selectedSquare ? getValidMoves(selectedSquare) : [];

  return (
    <DndContext 
        sensors={sensors}
        onDragStart={handleDragStart} 
        onDragEnd={handleDragEnd}
    >
      <div className="w-[min(80vw,80vh)] h-[min(80vw,80vh)] grid grid-cols-8 grid-rows-8 border-4 border-[#3a3a3a]">
        {board.map((row, rankIdx) => (
          row.map((square, fileIdx) => {
            const squareName = square ? square.square : (String.fromCharCode(97 + fileIdx) + (8 - rankIdx)) as SquareType;
            const isLight = (rankIdx + fileIdx) % 2 === 0;
            
            return (
              <Square
                key={squareName}
                square={squareName}
                piece={square}
                isLight={isLight}
                isSelected={selectedSquare === squareName}
                isLastMove={lastMove?.from === squareName || lastMove?.to === squareName}
                isCheck={checkSquare === squareName}
                isValidMove={validTargetSquares.includes(squareName)}
                onSelect={() => {
                    if (selectedSquare && selectedSquare !== squareName) {
                        try {
                           onMove({ from: selectedSquare, to: squareName });
                           setSelectedSquare(null);
                        } catch {
                           // Invalid move, maybe selecting a different piece
                           if (square) setSelectedSquare(squareName);
                           else setSelectedSquare(null);
                        }
                    } else if (square) {
                        setSelectedSquare(squareName);
                    } else {
                        setSelectedSquare(null);
                    }
                }}
              />
            );
          })
        ))}
      </div>
      <DragOverlay>
        {activePiece ? (
            <div className="w-12 h-12">
               <Piece id="drag-overlay" type={activePiece.type} color={activePiece.color} />
            </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};
