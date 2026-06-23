const { ccclass, property } = cc._decorator;

@ccclass
export default class PopupView extends cc.Component {
    @property(cc.Node)
    panel: cc.Node = null;

    @property(cc.Label)
    titleLabel: cc.Label = null;

    @property(cc.Label)
    messageLabel: cc.Label = null;

    @property(cc.Button)
    actionButton: cc.Button = null;

    private actionCallback: () => void = null;
    private buttonLabel: cc.Label = null;

    protected start(): void {
        if (this.actionButton) {
            this.buttonLabel = this.actionButton.getComponentInChildren(cc.Label);

            this.actionButton.node.on("click", () => {
                if (this.actionCallback) {
                    this.actionCallback();
                }
            });
        }

        this.hide();
    }

    public showWin(cb: () => void): void {
        this.show({
            title: "Победа!",
            message: "Ты молодец",
            buttonText: "Рестарт!",
            callback: cb,
        });
    }

    public showLose(cb: () => void): void {
        this.show({
            title: "Поражение",
            message: "Попробуй ещё разок",
            buttonText: "Рестарт!",
            callback: cb,
        });
    }

    public showNoMoves(remainingShuffles: number, cb: () => void): void {
        this.show({
            title: "Нет ходов",
            message: `Поле перемешано.\nОсталось шафлов: ${remainingShuffles}`,
            buttonText: "Продолжить",
            callback: cb,
        });
    }

    public hide(): void {
        if (this.panel) {
            this.panel.active = false;
        }

        this.actionCallback = null;
    }

    private show(params: {
        title: string;
        message: string;
        buttonText: string;
        callback: () => void;
    }): void {
        if (this.panel) {
            this.panel.active = true;
            this.panel.opacity = 255;
            this.panel.scale = 1;
            this.panel.zIndex = 10000;
        }

        if (this.titleLabel) {
            this.titleLabel.string = params.title;
        }

        if (this.messageLabel) {
            this.messageLabel.string = params.message;
        }

        if (this.buttonLabel) {
            this.buttonLabel.string = params.buttonText;
        }

        this.actionCallback = params.callback;
    }
}
