// Computes score gained for removed tiles. Simple linear formula.
export class ScoreService {
    constructor(private readonly scorePerTile: number) {}

    calculateScore(removedCount: number): number {
        return removedCount * this.scorePerTile;
    }
}
