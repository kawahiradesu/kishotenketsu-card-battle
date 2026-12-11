import {
  createInitialState,
  playCard,
  endTurn,
  getBattleResult,
  startBattle,
  canPlayCard
} from "../battle";
import { test, expect } from "vitest";

import { sampleCards } from "../data/card";

// check は中身だけ expect に差し替え。呼び出し側の check(...) はそのまま使える
function check(
  label: string,
  actual: number | string | boolean,
  expected: number | string | boolean
) {
  expect(actual, label).toBe(expected);
}

// ==========================================
// playCard
// ==========================================
test("承のカードを使うと章が承になり、ブロックが9になる", () => {
  const s1 = createInitialState(sampleCards);
  s1.hand = [sampleCards[1]];
  playCard(s1, 0);
  check("章が承になる", s1.currentPhase, "承");
  check("ブロックが9", s1.playerBlock, 9);
  check("手札が0枚", s1.hand.length, 0);
  check("捨て札が1枚", s1.discardPile.length, 1);
});

test("起の章で転のカードを使っても章は変わらない", () => {
  const s1 = createInitialState(sampleCards);
  s1.hand = [sampleCards[2]];
  playCard(s1, 0);
  check("章が変わらないはず！", s1.currentPhase, "起");
  check("ダメージ計算!", s1.currentEnemy.hp, 38);
  check("エネルギーのチェック", s1.energy, 1);
});

test("結のカードを使うと、残りの手札を捨てて3枚引く", () => {
  const s1 = createInitialState(sampleCards);
  s1.currentPhase = "転";
  s1.hand = [sampleCards[3], sampleCards[4]];
  s1.drawPile = [sampleCards[0], sampleCards[1], sampleCards[2]];
  playCard(s1, 1);
  check("手札のチェック", s1.hand.length, 3);
  check("山札のチェック", s1.drawPile.length, 0);
  check("捨て札のチェック", s1.discardPile.length, 2);
});

// ==========================================
// endTurn
// ==========================================
test("ブロック5でターン終了すると、ダメージは3になる", () => {
  const s1 = createInitialState(sampleCards);
  s1.hand = [sampleCards[0], sampleCards[1]];
  s1.playerBlock = 5;
  s1.drawPile = [
    sampleCards[0],
    sampleCards[1],
    sampleCards[2],
    sampleCards[3],
    sampleCards[4],
  ];
  endTurn(s1);
  check("ブロック処理チェック", s1.playerBlock, 0);
  check("敵からのダメージチェック（ブロックあり）", s1.currentHero.hp, 67);
  check("手札チェック", s1.hand.length, 4);
  check("捨て札チェック", s1.discardPile.length, 2);
});

test("ブロックなしでターン終了すると、攻撃を全部受ける", () => {
  const s1 = createInitialState(sampleCards);
  endTurn(s1);
  check("敵からのダメージチェック（ブロックなし）", s1.currentHero.hp, 62);
});

test("ブロックが攻撃より多いと、HPは減らない", () => {
  const s1 = createInitialState(sampleCards);
  s1.playerBlock = 10;
  endTurn(s1);
  check("プレイヤーのHPが減らない", s1.currentHero.hp, 70);
});

// ==========================================
// createInitialState
// ==========================================
test("初期状態の山札は5枚で、元のデッキとは別の配列", () => {
  const s1 = createInitialState(sampleCards);
  check("山札が5枚", s1.drawPile.length, 5);
  check("元のデッキが5枚のまま", sampleCards.length, 5);
  check("別の配列であること", s1.drawPile === sampleCards, false);
});

test("状態は独立している（aのHPを減らしてもbは減らない）", () => {
  const a = createInitialState(sampleCards);
  const b = createInitialState(sampleCards);
  a.currentHero.hp -= 8;
  check("aのHPは減る", a.currentHero.hp, 62);
  check("bのHPは減らない", b.currentHero.hp, 70);
});

// ==========================================
// getBattleResult
// ==========================================
test("主人公HPが0なら負け", () => {
  const s1 = createInitialState(sampleCards);
  s1.currentHero.hp = 0;
  check("ヒーローの負け(hp = 0)", getBattleResult(s1), "lose");
});

test("主人公HPがマイナスでも負け", () => {
  const s1 = createInitialState(sampleCards);
  s1.currentHero.hp = -5;
  check("ヒーローの負け(オーバーキル)", getBattleResult(s1), "lose");
});

test("両方0以下なら負け（同時なら負けの仕様）", () => {
  const s1 = createInitialState(sampleCards);
  s1.currentHero.hp = 0;
  s1.currentEnemy.hp = 0;
  check("ヒーローの負け(敵hp=0,味方hp=0)", getBattleResult(s1), "lose");
});

test("敵HPが0なら勝ち", () => {
  const s1 = createInitialState(sampleCards);
  s1.currentEnemy.hp = 0;
  check("ヒーローの勝ち(敵hp = 0)", getBattleResult(s1), "win");
});

test("敵HPがマイナスでも勝ち", () => {
  const s1 = createInitialState(sampleCards);
  s1.currentEnemy.hp = -5;
  check("ヒーローの勝ち(敵hp = -5)", getBattleResult(s1), "win");
});

test("どちらも残っていれば戦闘継続", () => {
  const s1 = createInitialState(sampleCards);
  check("戦闘継続", getBattleResult(s1), "ongoing");
});

// ==========================================
// 戦闘終了後は操作できない
// ==========================================
test("勝った後は、カードを使えない", () => {
  const s = createInitialState(sampleCards);
  s.currentEnemy.hp = 0;
  s.hand = [sampleCards[3]];
  playCard(s, 0);
  check("手札が減らない(勝ち)", s.hand.length, 1);
  check("エナジーが減らない(勝ち)", s.energy, 3);
});

test("負けた後は、カードを使えない", () => {
  const s = createInitialState(sampleCards);
  s.currentHero.hp = 0;
  s.hand = [sampleCards[3]];
  playCard(s, 0);
  check("手札が減らない(負け)", s.hand.length, 1);
  check("エナジーが減らない(負け)", s.energy, 3);
});

test("勝った後は、ターン終了しても何も起きない", () => {
  const s = createInitialState(sampleCards);
  s.currentEnemy.hp = 0;
  s.playerBlock = 0;
  s.hand = [];
  endTurn(s);
  check("主人公HPが減らない", s.currentHero.hp, 70);
  check("手札が引かれない", s.hand.length, 0);
});

test("ターン終了の攻撃で倒れたら、次の手札は引かない", () => {
  const s = createInitialState(sampleCards);
  s.currentHero.hp = 5; // 攻撃8で倒れる状態
  s.playerBlock = 0;
  s.hand = [];
  endTurn(s);
  check("主人公が倒れる", s.currentHero.hp, -3);
  check("手札が引かれない", s.hand.length, 0);
});

// ==========================================
// startBattle
// ==========================================
test("戦闘開始で手札が4枚になる", () => {
  const s = startBattle(sampleCards);
  check("手札が4枚", s.hand.length, 4);
  check("山札が1枚", s.drawPile.length, 1);
  check("元のデッキが5枚のまま", sampleCards.length, 5);
});

test("エナジーが足りていれば、カードを使える", () => {
  const s = createInitialState(sampleCards);
  s.hand = [sampleCards[0]];  
  check("使える", canPlayCard(s, 0), true);
});

test("エナジー不足", () => {
  const s = createInitialState(sampleCards);
  s.energy = 0
  s.hand = [sampleCards[0]];
  check("使えない",canPlayCard(s,0),false)
});

test("戦闘が終わっている", () => {
  const s = createInitialState(sampleCards);
  s.currentHero.hp = 0
  s.hand = [sampleCards[0]]
  check("使えない",canPlayCard(s,0),false)
})

test("存在しない番号", () => {
  const s = createInitialState(sampleCards);
  s.hand = [sampleCards[0]]
  check("使えない",canPlayCard(s,99),false)
})