import { Chess, type Color, type PieceSymbol } from 'chess.js';

const PIECE_VALUES: Record<PieceSymbol, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

// Simplified PSTs (from memory/common sources)
const PAWN_PST = [
    [0,  0,  0,  0,  0,  0,  0,  0],
    [50, 50, 50, 50, 50, 50, 50, 50],
    [10, 10, 20, 30, 30, 20, 10, 10],
    [5,  5, 10, 25, 25, 10,  5,  5],
    [0,  0,  0, 20, 20,  0,  0,  0],
    [5, -5,-10,  0,  0,-10, -5,  5],
    [5, 10, 10,-20,-20, 10, 10,  5],
    [0,  0,  0,  0,  0,  0,  0,  0]
];

const KNIGHT_PST = [
    [-50,-40,-30,-30,-30,-30,-40,-50],
    [-40,-20,  0,  0,  0,  0,-20,-40],
    [-30,  0, 10, 15, 15, 10,  0,-30],
    [-30,  5, 15, 20, 20, 15,  5,-30],
    [-30,  0, 15, 20, 20, 15,  0,-30],
    [-30,  5, 10, 15, 15, 10,  5,-30],
    [-40,-20,  0,  5,  5,  0,-20,-40],
    [-50,-40,-30,-30,-30,-30,-40,-50]
];

const BISHOP_PST = [
    [-20,-10,-10,-10,-10,-10,-10,-20],
    [-10,  0,  0,  0,  0,  0,  0,-10],
    [-10,  0,  5, 10, 10,  5,  0,-10],
    [-10,  5,  5, 10, 10,  5,  5,-10],
    [-10,  0, 10, 10, 10, 10,  0,-10],
    [-10, 10, 10, 10, 10, 10, 10,-10],
    [-10,  5,  0,  0,  0,  0,  5,-10],
    [-20,-10,-10,-10,-10,-10,-10,-20]
];

const ROOK_PST = [
    [0,  0,  0,  0,  0,  0,  0,  0],
    [5, 10, 10, 10, 10, 10, 10,  5],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [-5,  0,  0,  0,  0,  0,  0, -5],
    [0,  0,  0,  5,  5,  0,  0,  0]
];

const QUEEN_PST = [
    [-20,-10,-10, -5, -5,-10,-10,-20],
    [-10,  0,  0,  0,  0,  0,  0,-10],
    [-10,  0,  5,  5,  5,  5,  0,-10],
    [-5,  0,  5,  5,  5,  5,  0, -5],
    [0,  0,  5,  5,  5,  5,  0, -5],
    [-10,  5,  5,  5,  5,  5,  0,-10],
    [-10,  0,  5,  0,  0,  0,  0,-10],
    [-20,-10,-10, -5, -5,-10,-10,-20]
];

const KING_PST = [
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-30,-40,-40,-50,-50,-40,-40,-30],
    [-20,-30,-30,-40,-40,-30,-30,-20],
    [-10,-20,-20,-20,-20,-20,-20,-10],
    [20, 20,  0,  0,  0,  0, 20, 20],
    [20, 30, 10,  0,  0, 10, 30, 20]
];

// Reused helper for getting piece value at position
function getPieceValue(piece: { type: PieceSymbol; color: Color }, r: number, c: number): number {
    const value = PIECE_VALUES[piece.type];
    let pstValue = 0;
    
    // Flip board index for black for PST if needed?
    // Usually PSTs are defined for White. For Black, we need to map row 0->7, 1->6 etc.
    // My loops below iterate 0..7 (rank 8 to 1?).
    // chess.js board[0] is rank 8 (black side usually).
    // So if I use board[r][c], r=0 is rank 8.
    // If piece is white, rank 8 is "far away".
    // White starts at rank 1 (r=7).
    
    // My PSTs are defined such that index [0][0] corresponds to a8? or a1?
    // Standard PSTs are usually from White's perspective, starting from rank 1?
    // Let's assume these arrays are visual: top-left is a8.
    // So PAWN_PST[0] is rank 8. PAWN_PST[7] is rank 1.
    // White pawns start at rank 2 (index 6).
    // So visual representation matches board array indices?
    
    // If piece is White:
    // We use the table as is? 
    // Wait, usually White promotes at rank 8 (index 0).
    // PAWN_PST[0] has 0s (no pawn there usually, or promoted). PAWN_PST[1] has 50s.
    // This matches rank 7 (index 1). So yes, index 0 is rank 8.
    // So for White, simpler: use table directly?
    
    // Wait, if White is at bottom (index 7), moving UP (to index 0).
    // PAWN_PST[1] is rank 7 (almost promotion). Value 50. Correct.
    // So for White, we use table[r][c] directly if table matches board layout (0=rank 8).
    
    // For Black, Black starts at top (index 1 for pawns). Moves DOWN (to index 7).
    // Black promotion is at index 7.
    // Black rank 7 (index 1) logic corresponds to White rank 2 (index 6).
    // So for Black, we need to mirror evaluating.
    // pstValue = TABLE[7-r][c] (mirror ranks).
    
    const isWhite = piece.color === 'w';
    const rank = isWhite ? r : 7 - r;
    const file = c; // Mirror file? No, usually symmetric or King side diff.
    // Actually King side is different. e1 vs e8.
    // White King e1 (7, 4). Black King e8 (0, 4).
    // If I mirror rank for Black: 7-0 = 7. Matches White's starting rank.
    // What about King side/Queen side?
    // d1 (Queen) vs d8 (Queen).
    // For general pieces, side doesn't matter much or is symmetric.
    // But King PST is often specific.
    // Let's assume symmetric file or just ignore file mirroring for now (except valid index).
    
    if (piece.type === 'p') pstValue = PAWN_PST[rank][file];
    else if (piece.type === 'n') pstValue = KNIGHT_PST[rank][file];
    else if (piece.type === 'b') pstValue = BISHOP_PST[rank][file];
    else if (piece.type === 'r') pstValue = ROOK_PST[rank][file];
    else if (piece.type === 'q') pstValue = QUEEN_PST[rank][file];
    else if (piece.type === 'k') pstValue = KING_PST[rank][file];
    
    return value + pstValue;
}

export function evaluateBoard(game: Chess): number {
    const board = game.board();
    let score = 0;
    // Positive score = White advantage
    // Negative score = Black advantage
    
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const piece = board[r][c];
            if (piece) {
                const val = getPieceValue(piece, r, c);
                score += piece.color === 'w' ? val : -val;
            }
        }
    }
    
    return score;
}
