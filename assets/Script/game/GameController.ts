import { GameConfig } from "../config/GameConfig";
import { SeededRandom } from "../util/SeededRandom";
import { BoardModel } from "../domain/BoardModel";
import { Position, positionsEqual } from "../domain/Position";
import { BoosterMode } from "../domain/BoosterMode";
import { GameStatus } from "../domain/GameStatus";
import { GameSnapshot, MoveResult, MoveFailReason, TileMove } from "../domain/results";
import { TileFactory } from "../domain/services/TileFactory";
import { ClusterFinder } from "../domain/services/ClusterFinder";
import { BoardMutator } from "../domain/services/BoardMutator";
import { GravityService } from "../domain/services/GravityService";
import { SpawnService } from "../domain/services/SpawnService";
import { ScoreService } from "../domain/services/ScoreService";
import { BoosterService } from "../domain/services/BoosterService";
import { ShuffleService } from "../domain/services/ShuffleService";
import { WinLoseService } from "../domain/services/WinLoseService";

// Application layer: owns game state and orchestrates a move.
// Knows the rules, but nothing about Cocos nodes.
//
// Booster rule (documented): boosters do NOT consume a regular move.
// Only a normal blast click decrements movesLeft.
export class GameController {
    private readonly config: GameConfig;
    private readonly factory: TileFactory;
    private readonly clusterFinder = new ClusterFinder();
    private readonly mutator = new BoardMutator();
    private readonly gravity = new GravityService();
    private readonly spawn: SpawnService;
    private readonly score: ScoreService;
    private readonly booster = new BoosterService();
    private shuffler: ShuffleService;
    private readonly winLose = new WinLoseService();

    private board: BoardModel;
    private scoreValue = 0;
    private movesLeft = 0;
    private bombCount = 0;
    private teleportCount = 0;
    private activeBooster: BoosterMode = "none";
    private selected: Position | null = null;
    private shuffleCount = 0;
    private status: GameStatus = "playing";

    constructor(config: GameConfig, seed: number) {
        this.config = config;
        const rng = new SeededRandom(seed);
        this.factory = new TileFactory(config.colors, rng);
        this.spawn = new SpawnService(this.factory);
        this.score = new ScoreService(config.scorePerTile);
        this.shuffler = new ShuffleService(rng);
        this.board = new BoardModel(config.rows, config.cols);
    }

    startNewGame(): GameSnapshot {
        this.board = new BoardModel(this.config.rows, this.config.cols);
        this.board.forEachCell((_, pos) => {
            this.board.setTile(pos, this.factory.createRandomTile());
        });
        this.scoreValue = 0;
        this.movesLeft = this.config.movesLimit;
        this.bombCount = this.config.bombCount;
        this.teleportCount = this.config.teleportCount;
        this.activeBooster = "none";
        this.selected = null;
        this.shuffleCount = 0;
        this.status = "playing";
        return this.getSnapshot();
    }

    handleTileClick(pos: Position): MoveResult {
        if (this.status !== "playing") {
            return this.invalidResult("gameOver");
        }
        if (!this.board.isInside(pos)) {
            return this.invalidResult("tapOutside");
        }
        if (this.activeBooster === "bomb") {
            return this.processBomb(pos);
        }
        if (this.activeBooster === "teleport") {
            return this.processTeleport(pos);
        }
        return this.processBlast(pos);
    }

    activateBooster(mode: "bomb" | "teleport"): GameSnapshot {
        if (this.status !== "playing") {
            return this.getSnapshot();
        }
        if (mode === "bomb" && this.bombCount <= 0) {
            return this.getSnapshot();
        }
        if (mode === "teleport" && this.teleportCount <= 0) {
            return this.getSnapshot();
        }
        // Toggle off if the same booster is tapped again.
        this.activeBooster = this.activeBooster === mode ? "none" : mode;
        this.selected = null;
        return this.getSnapshot();
    }

    clearBooster(): GameSnapshot {
        this.activeBooster = "none";
        this.selected = null;
        return this.getSnapshot();
    }

    getSnapshot(): GameSnapshot {
        return {
            rows: this.config.rows,
            cols: this.config.cols,
            cells: this.board.snapshotCells(),
            score: this.scoreValue,
            targetScore: this.config.targetScore,
            movesLeft: this.movesLeft,
            bombCount: this.bombCount,
            teleportCount: this.teleportCount,
            activeBooster: this.activeBooster,
            selected: this.selected ? { row: this.selected.row, col: this.selected.col } : null,
            shuffleCount: this.shuffleCount,
            status: this.status,
        };
    }

    private processBlast(pos: Position): MoveResult {
        const cluster = this.clusterFinder.findCluster(this.board, pos);
        if (cluster.length < this.config.minClusterSize) {
            return this.invalidResult("noCluster");
        }

        this.movesLeft--;
        const removed = this.mutator.removeTiles(this.board, cluster);
        const scoreDelta = this.score.calculateScore(removed.length);
        this.scoreValue += scoreDelta;
        const moved = this.gravity.applyGravity(this.board);
        const spawned = this.spawn.spawnNewTiles(this.board);

        const result = this.finalize(scoreDelta);
        result.removed = removed;
        result.moved = moved;
        result.spawned = spawned;
        return result;
    }

    private processBomb(pos: Position): MoveResult {
        const area = this.booster.getBombArea(this.board, pos, this.config.bombRadius);
        const removed = this.mutator.removeTiles(this.board, area);
        if (removed.length === 0) {
            return this.invalidResult("noTilesAffected");
        }

        this.bombCount--;
        this.activeBooster = "none";
        const scoreDelta = this.score.calculateScore(removed.length);
        this.scoreValue += scoreDelta;
        const moved = this.gravity.applyGravity(this.board);
        const spawned = this.spawn.spawnNewTiles(this.board);

        const result = this.finalize(scoreDelta);
        result.removed = removed;
        result.moved = moved;
        result.spawned = spawned;
        return result;
    }

    private processTeleport(pos: Position): MoveResult {
        if (!this.board.getTile(pos)) {
            return this.invalidResult("emptyCell");
        }

        // First selection: remember and let the view highlight it.
        if (!this.selected) {
            this.selected = { row: pos.row, col: pos.col };
            return this.snapshotResult();
        }

        // Tapping the same tile cancels the selection.
        if (positionsEqual(this.selected, pos)) {
            this.selected = null;
            return this.snapshotResult();
        }

        const swapped = this.booster.swapTiles(this.board, this.selected, pos);
        this.selected = null;
        this.activeBooster = "none";
        if (!swapped) {
            return this.snapshotResult();
        }
        this.teleportCount--;

        // Swap does not auto-resolve clusters; the player blasts manually.
        const result = this.finalize(0);
        result.swapped = swapped;
        return result;
    }

    // Recomputes available moves (with auto-shuffle) and final status.
    private finalize(scoreDelta: number): MoveResult {
        let hasMoves = this.clusterFinder.hasAvailableMoves(this.board, this.config.minClusterSize);
        let shuffled: TileMove[] | undefined;

        if (!hasMoves && this.scoreValue < this.config.targetScore && this.movesLeft > 0) {
            shuffled = [];
            while (!hasMoves && this.shuffleCount < this.config.maxShuffleCount) {
                this.shuffleCount++;
                shuffled = shuffled.concat(this.shuffler.shuffle(this.board));
                hasMoves = this.clusterFinder.hasAvailableMoves(this.board, this.config.minClusterSize);
            }
        }

        this.status = this.winLose.getStatus(
            this.scoreValue,
            this.config.targetScore,
            this.movesLeft,
            hasMoves,
        );

        return {
            valid: true,
            removed: [],
            moved: [],
            spawned: [],
            shuffled,
            scoreDelta,
            snapshot: this.getSnapshot(),
        };
    }

    private snapshotResult(): MoveResult {
        return {
            valid: true,
            removed: [],
            moved: [],
            spawned: [],
            scoreDelta: 0,
            snapshot: this.getSnapshot(),
        };
    }

    private invalidResult(failReason: MoveFailReason): MoveResult {
        return {
            valid: false,
            failReason,
            removed: [],
            moved: [],
            spawned: [],
            scoreDelta: 0,
            snapshot: this.getSnapshot(),
        };
    }
}
