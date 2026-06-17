import { TileColor } from "../TileColor";
import { TileModel } from "../TileModel";

// Single source of unique tile ids and random colors.
// Keeps id generation out of spawn/init logic (DRY).
export class TileFactory {
    private nextId = 1;
    private readonly colors: ReadonlyArray<TileColor>;

    constructor(colors: ReadonlyArray<TileColor>) {
        this.colors = colors;
    }

    createTile(color: TileColor): TileModel {
        return { id: this.nextId++, color, special: "none" };
    }

    createRandomTile(): TileModel {
        return this.createTile(this.randomColor());
    }

    randomColor(): TileColor {
        const index = Math.floor(Math.random() * this.colors.length);
        return this.colors[index];
    }
}
