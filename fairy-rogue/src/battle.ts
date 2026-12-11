import type {     
  Card,            
  Hero,
  GameState,
  StoryPhase,
  BattleResult,
} from "./types";  

import {
  createAlice
} from "./data/heroes"

import{
  createSlime
}from "./data/enemies"

export const TURN_HAND_SIZE = 4

export const PHASE_ORDER: StoryPhase[] = ["起", "承", "転", "結"];
export function getNextPhase(currentPhase: StoryPhase, cardTag?: StoryPhase): StoryPhase {
  if (!cardTag) {
    return currentPhase;
  }

  const currentIndex = PHASE_ORDER.indexOf(currentPhase);
  const nextIndex = (currentIndex + 1) % PHASE_ORDER.length;
  const expectedNextPhase = PHASE_ORDER[nextIndex];

  if (cardTag === expectedNextPhase) {
    return expectedNextPhase;
  }

  return currentPhase;
}

function shuffle(deck: Card[]): Card[] {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = deck[i];
    deck[i] = deck[j];
    deck[j] = temp;
  }
  return deck;
}

function drawCards(state:GameState,count: number): void{
  for (let i = 0;  i < count; i++){
    if (state.drawPile.length === 0){
      if (state.discardPile.length === 0){
        break;
      }
      state.drawPile = shuffle(state.discardPile);
      state.discardPile = []
    }
    const card = state.drawPile.pop();
    if (card){
      state.hand.push(card)
    }
  }
}

function onPhaseChange(state:GameState): void{
  if (state.currentHero.name === "不思議の国のアリス"){
    if (state.currentPhase === "起"){
      drawCards(state,1)
    }
    if (state.currentPhase === "承"){
      state.playerBlock += 3
    } 
    if (state.currentPhase === "結"){
      state.discardPile.push(...state.hand.splice(0))
      drawCards(state,3)
    }
  }
}

export function createInitialState(deck:Card[]):GameState {
  const copied: Card[] = [];
  for (let i = 0; i < deck.length; i++) {
    copied.push(deck[i]);
  }
  return{
  energy : 3,
  currentHero : createAlice(),
  currentPhase : "起",
  playerBlock : 0,
  currentEnemy : createSlime(),
  drawPile : shuffle(copied),
  hand : [],
  discardPile : [],
  }
} 

function calculateDamage(hero: Hero, currentPhase: StoryPhase, card: Card): number {

  let damage = card.damage ?? 0;

  if (hero.name === "不思議の国のアリス" && currentPhase === "転") {
    damage = Math.floor(damage * 1.5);
  }

  return damage;
}
export function canPlayCard(state:GameState,handIndex:number):boolean{
  if (getBattleResult(state) !== "ongoing"){
      return false
    }
  const card = state.hand[handIndex]
  if (!card) return false;
  return card.cost <= state.energy
}

export function playCard(state:GameState,handIndex:number): void{
  const card = state.hand[handIndex]
  if (! canPlayCard(state,handIndex)){
      return
  }
  state.energy -= card.cost;
  const beforePhase = state.currentPhase
  if (card.damage){
    state.currentEnemy.hp -= calculateDamage(state.currentHero,state.currentPhase,card)
    }
  if (card.block){
    state.playerBlock += card.block
  }
  if (card.draw){
    drawCards(state,card.draw)
  }
  if (card.getEnergy){
    state.energy += card.getEnergy
  }

  state.currentPhase = getNextPhase(state.currentPhase,card.tag)
  state.hand.splice(handIndex, 1)
  state.discardPile.push(card)
  if (beforePhase !== state.currentPhase){
    console.log("章が変わった！")
    onPhaseChange(state)
  }
}

export function endTurn(state:GameState):void{
  if (getBattleResult(state)  !== "ongoing"){
    return
  }
  const effectiveDamage = Math.max(0,state.currentEnemy.attack - state.playerBlock)
  state.currentHero.hp -= effectiveDamage
  
  state.discardPile.push(...state.hand.splice(0))
  state.playerBlock = 0
  state.energy = 3
   if (getBattleResult(state)  === "ongoing"){
    drawCards(state,TURN_HAND_SIZE)
  }
}

export function getBattleResult(state:GameState):BattleResult{
  if (state.currentHero.hp <= 0){
    return "lose"
  }
  else if (state.currentEnemy.hp <= 0){
    return "win"
  }
  else {
    return "ongoing"
  }
}

export function startBattle(deck: Card[]): GameState {
  const firstState = createInitialState(deck)
  drawCards(firstState,TURN_HAND_SIZE)
  return firstState
}