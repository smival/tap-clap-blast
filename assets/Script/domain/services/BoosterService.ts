import { BoardModel } from "../BoardModel";
import { Position } from "../Position";
import { TileSwap } from "../results";

// Booster board operations: bomb area and teleport swap.
export class BoosterService {
    // Square (Chebyshev) area around center within the given radius.
    getBombArea(board: BoardModel, center: Position, radius: number): Position[] {
        const area: Position[] = [];
        for (let row = center.row - radius; row <= center.row + radius; row++) {
            for (let col = center.col - radius; col <= center.col + radius; col++) {
                const pos = { row, col };
                if (board.isInside(pos)) {
                    area.push(pos);
                }
            }
        }
        return area;
    }

    // Swaps two tiles in place. Returns null if either cell is empty.
    swapTiles(board: BoardModel, a: Position, b: Position): TileSwap | null {
        const tileA = board.getTile(a);
        const tileB = board.getTile(b);
        if (!tileA || !tileB) {
            return null;
        }

        board.setTile(a, tileB);
        board.setTile(b, tileA);

        return {
            firstTileId: tileA.id,
            secondTileId: tileB.id,
            firstFrom: { row: a.row, col: a.col },
            firstTo: { row: b.row, col: b.col },
            secondFrom: { row: b.row, col: b.col },
            secondTo: { row: a.row, col: a.col },
        };
    }
}
