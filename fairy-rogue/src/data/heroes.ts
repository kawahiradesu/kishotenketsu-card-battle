import type {Hero} from "../types";

const redRidingHood: Hero = {
  name: "赤ずきんちゃん",
  maxHp:70,
  hp:70,
  phasePassives: {
    "起":"【出発!山奥の小屋へ】ワインとケーキが手札に加わる",
    "承":"【寄り道!!花を摘もう】綺麗な花が手札に加わる",
    "転":"【だまされた!飲み込まれる!!】狼が手札に加わる",
    "結":"【奇跡!猟師が助けてくれた!!!】猟師と大きな石が手札に加わる",
  }
}

export function createAlice():Hero {
  return{name: "不思議の国のアリス",
        maxHp: 70,
        hp: 70,
        phasePassives: {
    "起": "【迷い込み】ターン開始時のドロー +1",
    "承": "【お茶会】ブロック獲得量 +3",
    "転": "【狂乱の裁判】すべての攻撃ダメージ 1.5倍！",
    "結": "【夢覚め】手札をすべて捨てて3枚引く"
  }
}
}