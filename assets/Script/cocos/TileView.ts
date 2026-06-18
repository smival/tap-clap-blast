import { TileModel } from "../domain/TileModel";
import { Position } from "../domain/Position";

const { ccclass, property } = cc._decorator;

// Cocos component on the Tile prefab. Renders one tile and owns its animations.
@ccclass
export default class TileView extends cc.Component {
    @property(cc.Sprite) sprite: cc.Sprite = null;

    private tileId = -1;
    private row = -1;
    private col = -1;

    init(tile: TileModel, pos: Position, spriteFrame: cc.SpriteFrame): void {
        this.tileId = tile.id;
        this.sprite.spriteFrame = spriteFrame;
        this.node.scale = 1;
        this.node.opacity = 255;
        this.setGridPosition(pos);
    }

    getTileId(): number {
        return this.tileId;
    }

    getPosition(): Position {
        return { row: this.row, col: this.col };
    }

    setGridPosition(pos: Position): void {
        this.row = pos.row;
        this.col = pos.col;
        // Upper rows must draw in front to cover the pseudo-3D base of lower tiles.
        this.node.zIndex = -pos.row;
    }

    setSelected(value: boolean): void {
        this.node.scale = value ? 1.15 : 1;
    }

    playRemove(): Promise<void> {
        return new Promise<void>((resolve) => {
            cc.tween(this.node)
                .to(0.15, { scale: 0, opacity: 0 }, { easing: "quadIn" })
                .call(() => resolve())
                .start();
        });
    }

    playMoveTo(localPos: cc.Vec2): Promise<void> {
        return new Promise<void>((resolve) => {
            cc.tween(this.node)
                .to(0.3, { position: cc.v3(localPos.x, localPos.y, 0) }, { easing: "bounceOut" })
                .call(() => resolve())
                .start();
        });
    }

    playSpawn(fromPos: cc.Vec2, toPos: cc.Vec2): Promise<void> {
        this.node.setPosition(fromPos.x, fromPos.y);
        this.node.opacity = 255;
        return new Promise<void>((resolve) => {
            cc.tween(this.node)
                .to(0.35, { position: cc.v3(toPos.x, toPos.y, 0) }, { easing: "bounceOut" })
                .call(() => resolve())
                .start();
        });
    }
}
