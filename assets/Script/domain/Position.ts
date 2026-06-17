// Pure domain value: a cell coordinate on the board.
// row = 0 is the top row, col = 0 is the left column.
export interface Position {
    row: number;
    col: number;
}

export function makePosition(row: number, col: number): Position {
    return { row, col };
}

export function positionsEqual(a: Position, b: Position): boolean {
    return a.row === b.row && a.col === b.col;
}

// Stable string key for use in sets/maps during graph traversal.
export function positionKey(pos: Position): string {
    return pos.row + ":" + pos.col;
}
