import { TileColor } from "./TileColor";
import { TileSpecialType } from "./TileSpecialType";

// Pure data describing a single tile. `id` is unique and stable for its lifetime
// so the view layer can map it to a concrete TileView.
export interface TileModel {
    id: number;
    color: TileColor;
    special?: TileSpecialType;
}
