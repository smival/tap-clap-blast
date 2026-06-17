import { Position } from "../domain/Position";
import { TileModel } from "../domain/TileModel";
import { GameSnapshot } from "../domain/results";
import { GridLayout } from "./GridLayout";
import AssetRefs from "./AssetRefs";
import TileView from "./TileView";

const { ccclass, property } = cc._decorator;

// Renders the board and forwards tile clicks. Full rebuild is used for the
// initial render / restart; per-tile create/destroy helpers feed the animator.
@ccclass
export default class BoardView extends cc.Component {
    @property(cc.Prefab) tilePrefab: cc.Prefab = null;
    @property(AssetRefs) assetRefs: AssetRefs = null;
    // Native tile art size in px; also the grid step in board-local space.
    @property nativeTileSize = 100;
    // Empty space (px) kept around the board so it never touches screen edges.
    @property sideMargin = 20;
    // Vertical room reserved for HUD (top) and booster panel (bottom).
    @property reservedTop = 220;
    @property reservedBottom = 220;

    private layout: GridLayout = null;
    private tileViews: { [id: number]: TileView } = {};
    private clickCallback: (pos: Position) => void = null;
    private selectedView: TileView = null;

    setClickCallback(cb: (pos: Position) => void): void {
        this.clickCallback = cb;
    }

    renderSnapshot(snapshot: GameSnapshot): void {
        this.layout = new GridLayout(snapshot.rows, snapshot.cols, this.nativeTileSize);
        this.fitToScreen(snapshot.rows, snapshot.cols);
        this.node.removeAllChildren();
        this.tileViews = {};

        for (let row = 0; row < snapshot.rows; row++) {
            for (let col = 0; col < snapshot.cols; col++) {
                const tile = snapshot.cells[row][col];
                if (!tile) {
                    continue;
                }
                const pos: Position = { row, col };
                const view = this.createTileView(tile, pos);
                const local = this.layout.positionToLocal(pos);
                view.node.setPosition(local.x, local.y);
            }
        }
    }

    // Scales the whole board node so the grid fits the visible screen with
    // margins. Tiles keep their native size; only this node is scaled.
    private fitToScreen(rows: number, cols: number): void {
        const win = cc.winSize;
        const availW = win.width - this.sideMargin * 2;
        const availH = win.height - this.reservedTop - this.reservedBottom;
        const boardW = cols * this.nativeTileSize;
        const boardH = rows * this.nativeTileSize;
        const scale = Math.min(availW / boardW, availH / boardH, 1);
        this.node.scale = scale;
    }

    // Creates a tile node, registers it and binds input. Caller sets position.
    createTileView(tile: TileModel, pos: Position): TileView {
        const node = cc.instantiate(this.tilePrefab);
        node.parent = this.node;
        const view = node.getComponent(TileView);
        view.init(tile, pos, this.assetRefs.getTileSpriteFrame(tile.color));
        this.tileViews[tile.id] = view;
        this.bindClick(node, view);
        return view;
    }

    destroyTileView(id: number): void {
        const view = this.tileViews[id];
        if (!view) {
            return;
        }
        view.node.destroy();
        delete this.tileViews[id];
    }

    getLayout(): GridLayout {
        return this.layout;
    }

    getTileView(id: number): TileView {
        return this.tileViews[id];
    }

    // Highlights the tile at the given cell (teleport first selection).
    setSelectedCell(pos: Position | null): void {
        if (this.selectedView) {
            this.selectedView.setSelected(false);
            this.selectedView = null;
        }
        if (!pos) {
            return;
        }
        for (const id in this.tileViews) {
            const view = this.tileViews[id];
            const p = view.getPosition();
            if (p.row === pos.row && p.col === pos.col) {
                view.setSelected(true);
                this.selectedView = view;
                return;
            }
        }
    }

    private bindClick(node: cc.Node, view: TileView): void {
        node.on(cc.Node.EventType.TOUCH_END, () => {
            if (this.clickCallback) {
                this.clickCallback(view.getPosition());
            }
        });
    }
}
