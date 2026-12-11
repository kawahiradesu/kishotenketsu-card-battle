import type { Card } from "../types";

export const sampleCards: Card[] = [
  { id: "c1", name: "白ウサギを追う", cost: 1, type: "skill", draw: 2, tag: "起", description: "カードを2枚引く" },
  { id: "c2", name: "Eat Me クッキー", cost: 1, type: "block", block: 6, tag: "承", description: "ブロックを6得る" },
  { id: "c3", name: "首をはねよ！", cost: 2, type: "attack", damage: 12, tag: "転", description: "敵に12ダメージ" },
  { id: "c4", name: "トランプの嵐", cost: 1, type: "attack", damage: 7, description: "タグなし：章を維持して7ダメージ" },
  { id: "c5", name: "夢からの目覚め", cost: 2, type: "attack", damage: 15, tag: "結", description: "大団円：15ダメージを与え【起】へ戻る" }
];

export const EXTRA_CARDS: Record<string, Card> = {
  wine:   { id: "ex_wine",   name: "お見舞いのワイン",     cost: 0, type: "skill",  getEnergy: 1,  description: "エナジーを1回復" },
  cake:   { id: "ex_cake",   name: "おばあちゃんのケーキ", cost: 1, type: "block",  block: 6,  description: "ブロック6獲得" },
  flower: { id: "ex_flower", name: "道端の綺麗な花",       cost: 0, type: "skill",  draw: 1,  description: "カードを1枚引く" },
  wolf:   { id: "ex_wolf",   name: "お腹を空かせた狼",     cost: 1, type: "skill",  description: "敵を1ターン飲み込む" },
  hunter: { id: "ex_hunter", name: "駆けつけた猟師",       cost: 2, type: "attack", damage: 14, description: "敵に14ダメージ" },
  stone:  { id: "ex_stone",  name: "重たい大きな石",       cost: 1, type: "attack", damage: 8,  description: "8ダメージ" },
};