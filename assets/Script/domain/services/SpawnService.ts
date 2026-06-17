import { BoardModel } from "../BoardModel";
import { TileSpawn } from "../results";
import { TileFactory } from "./TileFactory";

// Fills empty cells (which gravity left on top of each column) with new tiles.
export class SpawnService {
    constructor(private readonly factory: TileFactory) {}

    spawnNewTiles(board: BoardModel): TileSpawn[] {
        const spawns: TileSpawn[] = [];

        for (let col = 0; col < board.cols; col++) {
            // Count empties in this column to stack virtual spawn positions above.
            let emptyCount = 0;
            for (let row = 0; row < board.rows; row++) {
                if (!board.getTile({ row, col })) {
                    emptyCount++;
                }
            }

            let spawnIndex = 0;
            for (let row = 0; row < board.rows; row++) {
                if (board.getTile({ row, col })) {
                    continue;
                }
                const tile = this.factory.createRandomTile();
                board.setTile({ row, col }, tile);
                // Virtual start above the board, ordered so higher cells fall further.
                const from = { row: row - emptyCount + spawnIndex, col };
                spawns.push({ tile, from, to: { row, col } });
                spawnIndex++;
            }
        }

        return spawns;
    }
}
