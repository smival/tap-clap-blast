import { GameStatus } from "../domain/GameStatus";

const { ccclass, property } = cc._decorator;

// Win/lose popup with a fade + scale animation and a restart button.
@ccclass
export default class PopupView extends cc.Component {
    @property(cc.Node) panel: cc.Node = null;
    @property(cc.Sprite) image: cc.Sprite = null;
    @property(cc.SpriteFrame) winFrame: cc.SpriteFrame = null;
    @property(cc.SpriteFrame) loseFrame: cc.SpriteFrame = null;
    @property(cc.Button) restartButton: cc.Button = null;

    private restartCallback: () => void = null;

    onLoad(): void {
        this.node.active = false;
        // Fields are wired in the editor; guard so a half-built scene still runs.
        if (this.restartButton) {
            this.restartButton.node.on("click", () => {
                if (this.restartCallback) {
                    this.restartCallback();
                }
            });
        }
    }

    setRestartCallback(cb: () => void): void {
        this.restartCallback = cb;
    }

    show(status: GameStatus): void {
        if (this.image) {
            this.image.spriteFrame = status === "win" ? this.winFrame : this.loseFrame;
        }
        this.node.active = true;
        if (this.panel) {
            this.panel.scale = 0.8;
            this.panel.opacity = 0;
            cc.tween(this.panel)
                .to(0.25, { scale: 1, opacity: 255 }, { easing: "backOut" })
                .start();
        }
    }

    hide(): void {
        this.node.active = false;
    }
}
