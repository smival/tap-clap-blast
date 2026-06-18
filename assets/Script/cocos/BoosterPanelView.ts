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
        this.setHighlight(this.bombHighlight, snapshot.activeBooster === "bomb");
        this.setHighlight(this.teleportHighlight, snapshot.activeBooster === "teleport");
    }

    // Toggles a highlight node and runs a looping pulse while it is active.
    private setHighlight(node: cc.Node, active: boolean): void {
        if (!node || node.active === active) {
            return;
        }
        node.active = active;
        cc.Tween.stopAllByTarget(node);
        node.scale = 1;
        node.opacity = 255;
        if (active) {
            cc.tween(node)
                .repeatForever(
                    cc.tween()
                        .to(0.5, { scale: 1.12, opacity: 180 }, { easing: "sineInOut" })
                        .to(0.5, { scale: 1, opacity: 255 }, { easing: "sineInOut" }),
                )
                .start();
        }
    }
}
