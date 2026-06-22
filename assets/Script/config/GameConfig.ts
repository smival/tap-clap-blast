import { TileColor } from "../domain/TileColor";

// Config-driven game parameters. All tuning lives here.
export interface GameConfig {
    rows: number;
    cols: number;
    colors: TileColor[];
    movesLimit: number;
    targetScore: number;
    minClusterSize: number;
    bombRadius: number;
    teleportCount: number;
    bombCount: number;
    maxShuffleCount: number;
    scorePerTile: number;
}

export const DEFAULT_GAME_CONFIG: GameConfig = {
    rows: 9,
    cols: 9,
    colors: ["blue", "green", "pink", "red", "yellow"],
    movesLimit: 20,
    targetScore: 500,
    minClusterSize: 2,
    bombRadius: 1,
    teleportCount: 5,
    bombCount: 3,
    maxShuffleCount: 3,
    scorePerTile: 10,
};
