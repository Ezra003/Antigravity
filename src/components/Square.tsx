import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { twMerge } from 'tailwind-merge';
import type { Color, PieceSymbol } from 'chess.js';
import { Piece } from './Piece';

interface SquareProps {
  square: string;
  piece: { type: PieceSymbol; color: Color } | null;
  isLight: boolean;
  isSelected: boolean;
  isLastMove: boolean;
  isCheck: boolean;
  isValidMove: boolean;
  onSelect: () => void;
}

export const Square: React.FC<SquareProps> = ({
  square,
  piece,
  isLight,
  isSelected,
  isLastMove,
  isCheck,
  isValidMove,
  onSelect,
}) => {
  const { setNodeRef } = useDroppable({
    id: square,
  });

  return (
    <div
      ref={setNodeRef}
      onClick={onSelect}
      className={twMerge(
        'w-full h-full flex items-center justify-center relative',
        isLight ? 'bg-[#ebecd0]' : 'bg-[#779556]',
        isSelected && 'bg-yellow-200',
        isLastMove && 'bg-yellow-100',
        isCheck && 'bg-red-500',
        'cursor-pointer select-none'
      )}
    >
      {/* Coordinate labels (optional logic to render rank/file) */}
      
      {isValidMove && !piece && (
        <div className="w-4 h-4 rounded-full bg-black/20" />
      )}
      
      {isValidMove && piece && (
        <div className="absolute inset-0 border-4 border-black/20 rounded-full" />
      )}

      {piece && (
        <Piece
          id={`piece-${square}`}
          type={piece.type}
          color={piece.color} 
        />
      )}
    </div>
  );
};
