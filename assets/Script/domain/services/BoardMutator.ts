import { BoardModel } from "../BoardModel";
import { Position } from "../Position";
import { RemovedTile } from "../results";

// Removes tiles from the board and reports what was removed.
export class BoardMutator {
    removeTiles(board: BoardModel, positions: Position[]): RemovedTile[] {
        const removed: RemovedTile[] = [];
        for (const pos of positions) {
            const tile = board.getTile(pos);
            if (!tile) {
                continue;
            }
            removed.push({ tileId: tile.id, position: { row: pos.row, col: pos.col } });
            board.setTile(pos, null);
        }
        return removed;
    }
}
