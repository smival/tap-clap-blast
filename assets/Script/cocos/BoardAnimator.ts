import { MoveResult, TileMove } from "../domain/results";
import BoardView from "./BoardView";

// Orchestrates the visual phases of a MoveResult using TileView animations.
// No physics; everything is cc.tween based inside TileView.
export class BoardAnimator {
    constructor(private readonly boardView: BoardView) {}

    async animate(result: MoveResult): Promise<void> {
        if (result.swapped) {
            await this.animateSwap(result);
            return;
        }

        await this.animateRemove(result);
        await this.animateMoveAndSpawn(result);

        if (result.shuffled && result.shuffled.length > 0) {
            await this.animateMoves(result.shuffled);
        }
    }

    private async animateRemove(result: MoveResult): Promise<void> {
        const tasks = result.removed.map((r) => {
            const view = this.boardView.getTileView(r.tileId);
            if (!view) {
                return Promise.resolve();
            }
            return view.playRemove().then(() => this.boardView.destroyTileView(r.tileId));
        });
        await Promise.all(tasks);
    }

    private async animateMoveAndSpawn(result: MoveResult): Promise<void> {
        const layout = this.boardView.getLayout();
        const tasks: Promise<void>[] = [];

        for (const move of result.moved) {
            const view = this.boardView.getTileView(move.tileId);
            if (!view) {
                continue;
            }
            view.setGridPosition(move.to);
            tasks.push(view.playMoveTo(layout.positionToLocal(move.to)));
        }

        for (const spawn of result.spawned) {
            const view = this.boardView.createTileView(spawn.tile, spawn.to);
            tasks.push(view.playSpawn(layout.positionToLocal(spawn.from), layout.positionToLocal(spawn.to)));
        }

        await Promise.all(tasks);
    }

    private async animateSwap(result: MoveResult): Promise<void> {
        const swap = result.swapped;
        const layout = this.boardView.getLayout();
        const first = this.boardView.getTileView(swap.firstTileId);
        const second = this.boardView.getTileView(swap.secondTileId);

        const tasks: Promise<void>[] = [];
        if (first) {
            first.setGridPosition(swap.firstTo);
            tasks.push(first.playMoveTo(layout.positionToLocal(swap.firstTo)));
        }
        if (second) {
            second.setGridPosition(swap.secondTo);
            tasks.push(second.playMoveTo(layout.positionToLocal(swap.secondTo)));
        }
        await Promise.all(tasks);
    }

    private async animateMoves(moves: TileMove[]): Promise<void> {
        const layout = this.boardView.getLayout();
        const tasks = moves.map((move) => {
            const view = this.boardView.getTileView(move.tileId);
            if (!view) {
                return Promise.resolve();
            }
            view.setGridPosition(move.to);
            return view.playMoveTo(layout.positionToLocal(move.to));
        });
        await Promise.all(tasks);
    }
}
