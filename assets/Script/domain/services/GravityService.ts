import { BoardModel } from "../BoardModel";
import { TileMove } from "../results";

// Compacts every column downward, keeping tile order. Empty cells end up on top.
export class GravityService {
    applyGravity(board: BoardModel): TileMove[] {
        const moves: TileMove[] = [];

        for (let col = 0; col < board.cols; col++) {
            let writeRow = board.rows - 1;
            for (let row = board.rows - 1; row >= 0; row--) {
                const tile = board.getTile({ row, col });
                if (!tile) {
                    continue;
                }
                if (row !== writeRow) {
                    board.setTile({ row: writeRow, col }, tile);
                    board.setTile({ row, col }, null);
                    moves.push({ tileId: tile.id, from: { row, col }, to: { row: writeRow, col } });
                }
                writeRow--;
            }
        }

        return moves;
    }
}
