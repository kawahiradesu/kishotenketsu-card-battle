export type StoryPhase = "起" | "承" | "転" | "結";
export type CardType = "attack" | "block" | "skill";
export type BattleResult = "win" | "ongoing" | "lose"
export interface Hero {
  name: string;
  maxHp: number;
  hp: number;
  phasePassives: Record<StoryPhase, string>;
}
export interface Enemy{
  name:string;
  maxHp:number;
  hp:number;
  attack:number;
}
export interface GameState{
  energy:number;
  currentHero:Hero;
  currentPhase:StoryPhase;
  playerBlock:number;
  currentEnemy:Enemy;
  drawPile:Card[];
  hand:Card[];
  discardPile:Card[];
}

export interface Card {
  id: string;
  name: string;
  cost: number;
  type: CardType;
  damage?: number;
  block?: number;
  draw?: number;
  getEnergy?: number;
  tag?: StoryPhase; 
  isToken?: boolean
  description: string;
}