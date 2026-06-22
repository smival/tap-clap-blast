import { BoardModel } from "../BoardModel";
import { Position } from "../Position";
import { TileModel } from "../TileModel";
import { TileMove } from "../results";
import { SeededRandom } from "../../util/SeededRandom";

// Randomly redistributes existing tiles across their cells.
// Tile ids are preserved so the view animates them as moves.
export class ShuffleService {
    constructor(private readonly rng: SeededRandom) {}

    shuffle(board: BoardModel): TileMove[] {
        const tiles: TileModel[] = [];
        const positions: Position[] = [];

        board.forEachCell((tile, pos) => {
            if (tile) {
                tiles.push(tile);
                positions.push(pos);
            }
        });

        const origin = new Map<number, Position>();
        for (let i = 0; i < tiles.length; i++) {
            origin.set(tiles[i].id, positions[i]);
        }

        // Fisher-Yates over the tile array.
        for (let i = tiles.length - 1; i > 0; i--) {
            const j = this.rng.int(0, i);
            const tmp = tiles[i];
            tiles[i] = tiles[j];
            tiles[j] = tmp;
        }

        const moves: TileMove[] = [];
        for (let i = 0; i < positions.length; i++) {
            const pos = positions[i];
            const tile = tiles[i];
            board.setTile(pos, tile);
            const from = origin.get(tile.id) as Position;
            if (from.row !== pos.row || from.col !== pos.col) {
                moves.push({ tileId: tile.id, from, to: { row: pos.row, col: pos.col } });
            }
        }

        return moves;
    }
}
