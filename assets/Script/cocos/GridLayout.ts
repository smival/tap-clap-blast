import { Position } from "../domain/Position";

// Converts board coordinates to local positions inside BoardRoot.
// row 0 is the top row -> highest y. Board is centered on its anchor.
export class GridLayout {
    constructor(
        public readonly rows: number,
        public readonly cols: number,
        public readonly cellSize: number,
    ) {}

    positionToLocal(pos: Position): cc.Vec2 {
        const x = (pos.col - (this.cols - 1) / 2) * this.cellSize;
        const y = ((this.rows - 1) / 2 - pos.row) * this.cellSize;
        return cc.v2(x, y);
    }

    // Virtual position one full board height above the target cell,
    // used as the start point for spawn animations.
    spawnLocalAbove(pos: Position): cc.Vec2 {
        return this.positionToLocal({ row: pos.row - this.rows, col: pos.col });
    }
}
