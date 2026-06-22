import { GameStatus } from "../domain/GameStatus";

const { ccclass, property } = cc._decorator;

// Win/lose popup with a fade + scale animation and a restart button.
@ccclass
export default class PopupView extends cc.Component {
    @property(cc.Node) panel: cc.Node = null;
    @property(cc.Node) winNode: cc.Node = null;
    @property(cc.Node) loseNode: cc.Node = null;
    @property(cc.Button) restartButton: cc.Button = null;

    private restartCallback: () => void = null;

    protected start() {
        this.node.active = false;
        if (this.winNode) {
            this.winNode.active = false;
        }
        if (this.loseNode) {
            this.loseNode.active = false;
        }
        // Fields are wired in the editor; guard so a half-built scene still runs.
        if (this.restartButton) {
            this.restartButton.node.on("click", () => {
                if (this.restartCallback) {
                    this.restartCallback();
                }
                this.hide();
            });
        }
    }

    setRestartCallback(cb: () => void): void {
        this.restartCallback = cb;
    }

    show(status: GameStatus): void {
        this.node.active = true;
        if (this.winNode) {
            this.winNode.active = status === "win";
        }
        if (this.loseNode) {
            this.loseNode.active = status !== "win";
        }
        if (this.panel) {
            this.panel.scale = 1;
            this.panel.opacity = 255;
        }
    }

    hide(): void {
        this.node.active = false;
        if (this.winNode) {
            this.winNode.active = false;
        }
        if (this.loseNode) {
            this.loseNode.active = false;
        }
    }
}
