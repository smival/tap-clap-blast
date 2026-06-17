import { GameSnapshot } from "../domain/results";

const { ccclass, property } = cc._decorator;

// Shows booster counts and active state, dispatches booster clicks.
@ccclass
export default class BoosterPanelView extends cc.Component {
    @property(cc.Button) bombButton: cc.Button = null;
    @property(cc.Button) teleportButton: cc.Button = null;
    @property(cc.Label) bombCountLabel: cc.Label = null;
    @property(cc.Label) teleportCountLabel: cc.Label = null;
    @property(cc.Node) bombHighlight: cc.Node = null;
    @property(cc.Node) teleportHighlight: cc.Node = null;

    private bombCallback: () => void = null;
    private teleportCallback: () => void = null;

    onLoad(): void {
        // Fields are wired in the editor; guard so a half-built scene still runs.
        if (this.bombButton) {
            this.bombButton.node.on("click", () => this.bombCallback && this.bombCallback());
        }
        if (this.teleportButton) {
            this.teleportButton.node.on("click", () => this.teleportCallback && this.teleportCallback());
        }
    }

    setCallbacks(onBomb: () => void, onTeleport: () => void): void {
        this.bombCallback = onBomb;
        this.teleportCallback = onTeleport;
    }

    updateFromSnapshot(snapshot: GameSnapshot): void {
        if (this.bombCountLabel) {
            this.bombCountLabel.string = String(snapshot.bombCount);
        }
        if (this.teleportCountLabel) {
            this.teleportCountLabel.string = String(snapshot.teleportCount);
        }
        if (this.bombButton) {
            this.bombButton.interactable = snapshot.bombCount > 0;
        }
        if (this.teleportButton) {
            this.teleportButton.interactable = snapshot.teleportCount > 0;
        }
        if (this.bombHighlight) {
            this.bombHighlight.active = snapshot.activeBooster === "bomb";
        }
        if (this.teleportHighlight) {
            this.teleportHighlight.active = snapshot.activeBooster === "teleport";
        }
    }
}
