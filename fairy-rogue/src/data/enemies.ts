import type {     
  Enemy,
} from "../types";  
export function createSlime(): Enemy {
  return { name: "スライム", maxHp: 50, hp: 50, attack: 8 };
}