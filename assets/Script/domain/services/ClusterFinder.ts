import { BoardModel } from "../BoardModel";
import { Position, positionKey } from "../Position";

// 4-directional neighbours: up, down, left, right.
const DIRECTIONS: ReadonlyArray<Position> = [
    { row: -1, col: 0 },
    { row: 1, col: 0 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
];

// Finds connected same-color groups. Pure read-only logic.
export class ClusterFinder {
    // BFS from `start` over same-color, 4-connected tiles.
    findCluster(board: BoardModel, start: Position): Position[] {
        const startTile = board.getTile(start);
        if (!startTile) {
            return [];
        }

        const color = startTile.color;
        const visited = new Set<string>();
        const cluster: Position[] = [];
        const queue: Position[] = [start];
        visited.add(positionKey(start));

        while (queue.length > 0) {
            const current = queue.shift() as Position;
            cluster.push(current);

            for (const dir of DIRECTIONS) {
                const next: Position = { row: current.row + dir.row, col: current.col + dir.col };
                if (!board.isInside(next)) {
                    continue;
                }
                const key = positionKey(next);
                if (visited.has(key)) {
                    continue;
                }
                const tile = board.getTile(next);
                if (tile && tile.color === color) {
                    visited.add(key);
                    queue.push(next);
                }
            }
        }

        return cluster;
    }

    // True if at least one valid move (cluster >= minClusterSize) exists.
    hasAvailableMoves(board: BoardModel, minClusterSize: number): boolean {
        const visited = new Set<string>();
        let result = false;

        board.forEachCell((tile, pos) => {
            if (result || !tile || visited.has(positionKey(pos))) {
                return;
            }
            const cluster = this.findCluster(board, pos);
            for (const p of cluster) {
                visited.add(positionKey(p));
            }
            if (cluster.length >= minClusterSize) {
                result = true;
            }
        });

        return result;
    }

    // All valid clusters on the board (each cell counted once).
    findAllClusters(board: BoardModel, minClusterSize: number): Position[][] {
        const visited = new Set<string>();
        const clusters: Position[][] = [];

        board.forEachCell((tile, pos) => {
            if (!tile || visited.has(positionKey(pos))) {
                return;
            }
            const cluster = this.findCluster(board, pos);
            for (const p of cluster) {
                visited.add(positionKey(p));
            }
            if (cluster.length >= minClusterSize) {
                clusters.push(cluster);
            }
        });

        return clusters;
    }
}
