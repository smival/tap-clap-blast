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

            for (let row = 0; row < board.rows; row++) {
                if (board.getTile({ row, col })) {
                    continue;
                }
                const tile = this.factory.createRandomTile();
                board.setTile({ row, col }, tile);
                // Empty cells are contiguous at the top after gravity, so each new
                // tile starts `emptyCount` rows above its target. This keeps the
                // spawned column contiguous and falling a uniform distance.
                const from = { row: row - emptyCount, col };
                spawns.push({ tile, from, to: { row, col } });
            }
        }

        return spawns;
    }
}
