import { GameSnapshot } from "../domain/results";

const { ccclass, property } = cc._decorator;

// Shows remaining moves and score / target.
@ccclass
export default class HudView extends cc.Component {
    @property(cc.Label) movesLabel: cc.Label = null;
    @property(cc.Label) scoreLabel: cc.Label = null;

    updateFromSnapshot(snapshot: GameSnapshot): void {
        this.movesLabel.string = String(snapshot.movesLeft);
        this.scoreLabel.string = snapshot.score + "/" + snapshot.targetScore;
    }
}
