import { Position } from "./Position";
import { TileModel } from "./TileModel";

// Mutable grid of tiles. Holds state only, no game rules.
// cells[row][col]: row 0 is the top row, null means an empty cell.
export class BoardModel {
    readonly rows: number;
    readonly cols: number;
    private cells: Array<Array<TileModel | null>>;

    constructor(rows: number, cols: number) {
        this.rows = rows;
        this.cols = cols;
        this.cells = [];
        for (let row = 0; row < rows; row++) {
            const line: Array<TileModel | null> = [];
            for (let col = 0; col < cols; col++) {
                line.push(null);
            }
            this.cells.push(line);
        }
    }

    getTile(pos: Position): TileModel | null {
        return this.cells[pos.row][pos.col];
    }

    setTile(pos: Position, tile: TileModel | null): void {
        this.cells[pos.row][pos.col] = tile;
    }

    isInside(pos: Position): boolean {
        return pos.row >= 0 && pos.row < this.rows && pos.col >= 0 && pos.col < this.cols;
    }

    // Iterate every cell, top-left to bottom-right.
    forEachCell(fn: (tile: TileModel | null, pos: Position) => void): void {
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                fn(this.cells[row][col], { row, col });
            }
        }
    }

    // Immutable copy of the grid for snapshots passed to the view layer.
    snapshotCells(): Array<Array<TileModel | null>> {
        const matrix: Array<Array<TileModel | null>> = [];
        for (let row = 0; row < this.rows; row++) {
            const line: Array<TileModel | null> = [];
            for (let col = 0; col < this.cols; col++) {
                const tile = this.cells[row][col];
                line.push(tile ? { id: tile.id, color: tile.color, special: tile.special } : null);
            }
            matrix.push(line);
        }
        return matrix;
    }

    clone(): BoardModel {
        const copy = new BoardModel(this.rows, this.cols);
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                const tile = this.cells[row][col];
                copy.cells[row][col] = tile ? { id: tile.id, color: tile.color, special: tile.special } : null;
            }
        }
        return copy;
    }
}
