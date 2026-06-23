import { GameStatus } from "../GameStatus";

// Decides game status. Win takes priority over lose.
export class WinLoseService {
    getStatus(score: number, targetScore: number, movesLeft: number, hasMoves: boolean): GameStatus {
        if (score >= targetScore) {
            return "win";
        }
        if (movesLeft <= 0) {
            return "lose";
        }
        if (!hasMoves) {
            return "noMoves";
        }
        return "playing";
    }
}
