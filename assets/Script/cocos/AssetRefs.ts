import { TileColor } from "../domain/TileColor";

const { ccclass, property } = cc._decorator;

// Central holder for sprite frames and prefabs wired from the editor.
@ccclass
export default class AssetRefs extends cc.Component {
    @property(cc.SpriteFrame) tileBlue: cc.SpriteFrame = null;
    @property(cc.SpriteFrame) tileGreen: cc.SpriteFrame = null;
    @property(cc.SpriteFrame) tilePink: cc.SpriteFrame = null;
    @property(cc.SpriteFrame) tileRed: cc.SpriteFrame = null;
    @property(cc.SpriteFrame) tileYellow: cc.SpriteFrame = null;

    getTileSpriteFrame(color: TileColor): cc.SpriteFrame {
        switch (color) {
            case "blue": return this.tileBlue;
            case "green": return this.tileGreen;
            case "pink": return this.tilePink;
            case "red": return this.tileRed;
            case "yellow": return this.tileYellow;
        }
    }
}
