import "./style.css"
import {
    endTurn,
    playCard,
    startBattle,
    getBattleResult,
    canPlayCard,
    getNextPhase,
} from "./battle"

import {
    PHASE_ORDER
} from "./battle"

import {
    sampleCards
} from "./data/card"

import type {
    GameState,
    StoryPhase
} from "./types"

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) throw new Error("#app が見つかりません");
const state = startBattle(sampleCards)
let selectedIndex: number | null = null;
let hoveredIndex: number | null = null;

function render(state: GameState, app: HTMLDivElement): void {
    const result = getBattleResult(state);
    let html = "";
    let nextPhase: StoryPhase | null = null;
    const previewIndex = hoveredIndex !== null ? hoveredIndex : selectedIndex;

    if (previewIndex !== null) {
        const previewCard = state.hand[previewIndex];
        if (previewCard) {
            const next = getNextPhase(state.currentPhase, previewCard.tag);
            if (next !== state.currentPhase) {
                nextPhase = next;
            }
        }
    }
    if (result === "win") {
        html += `<h1>🎉 勝利！！${state.currentEnemy.name}を倒した！</h1>`;
    } else if (result === "lose") {
        html += `<h1>💀 敗北…${state.currentHero.name}は力尽きた…</h1>`;
    } else {
        html += `<div class="phases">`;
        for (const phase of PHASE_ORDER) {
            const isNext = phase === nextPhase;
            const isCurrent = phase === state.currentPhase;
            html += `<div class="phase-card ${isCurrent ? "current" : ""} ${isNext ? "next-phase" : ""}">${phase}</div>`;
        }
        html += `</div>`;
        html += `
        <div class="battlefield">
            <div class="hero">
                <p>自分のHP: ${state.currentHero.hp}</p>
                <p>残りエナジー: ${state.energy}</p>
                <p>ブロック: ${state.playerBlock}</p>
            </div>
            <div class="enemy">
                <p>敵のHP: ${state.currentEnemy.hp}</p>
            </div>
        </div>
        `;
        html += `<div class="hand">`;
        for (let i = 0; i < state.hand.length; i++) {
            const card = state.hand[i];
            const playable = canPlayCard(state, i);
            const isSelected = i === selectedIndex;
            html += `<button data-index="${i}" class="${playable ? "" : "unplayable"} ${isSelected ? "selected" : ""}">
            <span class="一行目">${card.name} </span> 
            <span class="二行目">（コスト${card.cost}）(${card.tag ?? "章無し"})</span>
            </button>`;
        }
        html += `</div>`;
        if (selectedIndex !== null) {
            const selectedCard = state.hand[selectedIndex];
            if (selectedCard) {
                html += `<div class="card-detail">`;
                html += `  <h3>${selectedCard.name}</h3>`;
                html += `  <p>${selectedCard.description}</p>`;
                html += `</div>`;
            }
        }
        html += `<button id="end-turn">ターン終了</button>`;
    }
    app.innerHTML = html
}

render(state, app)

app.addEventListener("click", (e) => {
    if (e.target instanceof HTMLElement) {        
        const button = e.target.closest("button");
        if (!button) return;
        if (button.id === "end-turn") {
            selectedIndex = null
            endTurn(state)
        }
        else if (button.dataset.index !== undefined) {
            const index = Number(button.dataset.index)
            if (selectedIndex === index) {
                playCard(state, index)
                selectedIndex = null;
            }
            else {
                selectedIndex = index
            }
        }
    }
    render(state, app)
})

app.addEventListener("mouseover", (e) => {
    if (e.target instanceof HTMLElement) {
        const button = e.target.closest("button");
        const newHover = button?.dataset.index !== undefined ? Number(button.dataset.index) : null;
        
        // 状態が変わったときだけ再描画する（無駄な再描画を防ぐ）
        if (hoveredIndex !== newHover) {
            hoveredIndex = newHover;
            render(state, app);
        }
    }
});

app.addEventListener("mouseout", (e) => {
    if (e.target instanceof HTMLElement && !app.contains(e.relatedTarget as Node)) {
        if (hoveredIndex !== null) {
            hoveredIndex = null;
            render(state, app);
        }
    }
});