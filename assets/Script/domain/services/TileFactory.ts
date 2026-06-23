import { TileColor } from "../TileColor";
import { TileModel } from "../TileModel";
import { SeededRandom } from "../../util/SeededRandom";

// Single source of unique tile ids and random colors.
// Keeps id generation out of spawn/init logic (DRY).
export class TileFactory {
    private nextId = 1;
    private readonly colors: ReadonlyArray<TileColor>;
    private readonly rng: SeededRandom;

    constructor(colors: ReadonlyArray<TileColor>, rng: SeededRandom) {
        this.colors = colors;
        this.rng = rng;
    }

    createTile(color: TileColor): TileModel {
        return { id: this.nextId++, color, special: "none" };
    }

    createRandomTile(): TileModel {
        return this.createTile(this.randomColor());
    }

    private randomColor(): TileColor {
        return this.rng.pick(this.colors as TileColor[]);
    }
}
