const { ccclass, property } = cc._decorator;

@ccclass
export default class BackgroundCover extends cc.Component {
	@property(cc.Node)
	targetNode: cc.Node = null; // обычно Canvas, можно оставить пустым

	onLoad() {
		this.fitToScreen();

		cc.view.setResizeCallback(() => {
			this.fitToScreen();
		});
	}

	start() {
		this.fitToScreen();
	}

	private fitToScreen(): void {
		const target = this.targetNode || cc.find("Canvas");

		if (!target) {
			cc.warn("[BackgroundCover] Canvas not found");
			return;
		}

		const targetWidth = target.width;
		const targetHeight = target.height;

		const bgWidth = this.node.width;
		const bgHeight = this.node.height;

		if (bgWidth <= 0 || bgHeight <= 0) {
			cc.warn("[BackgroundCover] Background size is invalid");
			return;
		}

		const scale = Math.max(
			targetWidth / bgWidth,
			targetHeight / bgHeight
		);

		this.node.setScale(scale);
		this.node.setPosition(0, 0);
	}
}
