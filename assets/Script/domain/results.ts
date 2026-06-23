import { Position } from "./Position";
import { TileModel } from "./TileModel";
import { BoosterMode } from "./BoosterMode";
import { GameStatus } from "./GameStatus";

// A tile that was removed from the board.
export interface RemovedTile {
    tileId: number;
    position: Position;
}

// A tile that changed its cell (gravity, swap or shuffle).
export interface TileMove {
    tileId: number;
    from: Position;
    to: Position;
}

// A newly spawned tile. `from` may be a virtual position above the board.
export interface TileSpawn {
    tile: TileModel;
    from: Position;
    to: Position;
}

// Result of a teleport/swap booster.
export interface TileSwap {
    firstTileId: number;
    secondTileId: number;
    firstFrom: Position;
    firstTo: Position;
    secondFrom: Position;
    secondTo: Position;
}

// Full game state at a point in time. HUD and board reads come from here.
export interface GameSnapshot {
    rows: number;
    cols: number;
    cells: Array<Array<TileModel | null>>;
    score: number;
    targetScore: number;
    movesLeft: number;
    bombCount: number;
    teleportCount: number;
    activeBooster: BoosterMode;
    selected: Position | null;
    shuffleCount: number;
    remainingShuffles: number;
    status: GameStatus;
}

// Why an action was rejected. Set only when MoveResult.valid === false.
// - tapOutside: click landed outside the board bounds
// - noCluster: blast group smaller than the minimum size
// - gameOver: game already finished (win/lose)
// - emptyCell: acted on an empty cell (e.g. teleport on a hole)
// - noTilesAffected: booster area contained no tiles (e.g. bomb in empty zone)
export type MoveFailReason =
    | "tapOutside"
    | "noCluster"
    | "gameOver"
    | "emptyCell"
    | "noTilesAffected";

// Describes everything that happened during a single action so the view
// can animate it. `snapshot` carries the resulting state (avoids field dups).
export interface MoveResult {
    valid: boolean;
    failReason?: MoveFailReason;
    removed: RemovedTile[];
    moved: TileMove[];
    spawned: TileSpawn[];
    swapped?: TileSwap;
    shuffled?: TileMove[];
    scoreDelta: number;
    snapshot: GameSnapshot;
    message?: string;
}
