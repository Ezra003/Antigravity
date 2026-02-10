import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import type { Color, PieceSymbol } from 'chess.js';
import { PIECES } from './PieceIcons';
import { CSS } from '@dnd-kit/utilities';

interface PieceProps {
  id: string; // e.g. "e4-w-p" to be unique? or just square coordinates?
  type: PieceSymbol;
  color: Color;
}

export const Piece: React.FC<PieceProps> = ({ id, type, color }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: id,
    data: { type, color, square: id.split('-')[0] }, // assuming id starts with square
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.8 : 1,
    cursor: 'grab',
  };

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes} className="w-4/5 h-4/5 flex items-center justify-center">
      <img
        src={PIECES[color][type]}
        alt={`${color} ${type}`}
        className="w-full h-full object-contain pointer-events-none" // prevent img drag default
      />
    </div>
  );
};
