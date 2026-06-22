// Deterministic LCG random generator (Numerical Recipes parameters).
// All random tile/color choices go through this class instead of Math.random().
export class SeededRandom {
    private seed: number;

    constructor(seed: number) {
        this.seed = seed >>> 0;
    }

    // Returns a float in [0, 1).
    next(): number {
        this.seed = (this.seed * 1664525 + 1013904223) >>> 0;
        return this.seed / 0x100000000;
    }

    // Returns an integer in the inclusive range [min, max].
    int(min: number, max: number): number {
        return Math.floor(this.next() * (max - min + 1)) + min;
    }

    // Deterministically picks one element from a non-empty array.
    pick<T>(items: T[]): T {
        return items[this.int(0, items.length - 1)];
    }
}
