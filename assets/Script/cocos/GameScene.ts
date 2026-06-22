import { DEFAULT_GAME_CONFIG } from "../config/GameConfig";
import { Position } from "../domain/Position";
import { GameController } from "../game/GameController";
import { SeedService } from "../util/SeedService";
import BoardView from "./BoardView";
import { BoardAnimator } from "./BoardAnimator";
import HudView from "./HudView";
import PopupView from "./PopupView";
import BoosterPanelView from "./BoosterPanelView";
import { GameSnapshot } from "../domain/results";

const { ccclass, property } = cc._decorator;

// Root scene component: creates the controller and wires the views.
@ccclass
export default class GameScene extends cc.Component {
    @property(BoardView) boardView: BoardView = null;
    @property(HudView) hudView: HudView = null;
    @property(PopupView) popupView: PopupView = null;
    @property(BoosterPanelView) boosterPanel: BoosterPanelView = null;
    @property(cc.Label) seedLabel: cc.Label = null;

    private controller: GameController = null;
    private animator: BoardAnimator = null;
    private busy = false;

    onLoad(): void {
        const seed = SeedService.resolve();
        this.controller = new GameController(DEFAULT_GAME_CONFIG, seed);
        if (this.seedLabel) {
            this.seedLabel.string = `Seed: ${seed}`;
        }
        this.animator = new BoardAnimator(this.boardView);
        this.boardView.setClickCallback(this.onTileClick.bind(this));
        if (this.popupView) {
            this.popupView.setRestartCallback(this.onRestart.bind(this));
        }
        if (this.boosterPanel) {
            this.boosterPanel.setCallbacks(
                () => this.onBoosterActivate("bomb"),
                () => this.onBoosterActivate("teleport"),
            );
        }
        this.startGame();
    }

    private startGame(): void {
        const snapshot = this.controller.startNewGame();
        this.boardView.renderSnapshot(snapshot);
        this.refreshHud(snapshot);
        if (this.popupView) {
            this.popupView.hide();
        }
    }

    private onRestart(): void {
        this.busy = false;
        this.startGame();
    }

    private onBoosterActivate(mode: "bomb" | "teleport"): void {
        if (this.busy) {
            return;
        }
        const snapshot = this.controller.activateBooster(mode);
        this.refreshHud(snapshot);
        this.boardView.setSelectedCell(snapshot.selected);
    }

    private async onTileClick(pos: Position): Promise<void> {
        // Ignore input while an animation is running to avoid state races.
        if (this.busy) {
            return;
        }
        const result = this.controller.handleTileClick(pos);
        if (!result.valid) {
            if (result.failReason) {
                cc.warn("Move rejected:", result.failReason);
            }
            return;
        }
        this.busy = true;
        await this.animator.animate(result);
        this.refreshHud(result.snapshot);
        this.boardView.setSelectedCell(result.snapshot.selected);
        if (result.snapshot.status !== "playing" && this.popupView) {
            this.popupView.show(result.snapshot.status);
        }
        this.busy = false;
    }

    private refreshHud(snapshot: GameSnapshot): void {
        if (this.hudView) {
            this.hudView.updateFromSnapshot(snapshot);
        }
        if (this.boosterPanel) {
            this.boosterPanel.updateFromSnapshot(snapshot);
        }
    }
}
