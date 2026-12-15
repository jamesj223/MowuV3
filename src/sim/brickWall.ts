/**
 * "Goldfishing the goldfish": play Mowu against a brick wall using the real
 * game store, so the simulation can never drift from the app.
 *
 * The brick-wall player has 40 life and does nothing: never blocks, never
 * removes, never counters, never attacks, ignores taxes/discard. That makes
 * Mowu's kill turn the *fastest* he can win, i.e. his clock, which we compare
 * with the bracket's "around N turns of setup before losing".
 *
 * Callers must make Math.random deterministic (see runSimulation) and run with
 * fake timers (the store's delta badges use setTimeout).
 */
import { useGameStore } from '@/store/useGameStore';
import { MOWU_COMMANDERS } from '@/data/commanders';
import { EVENT_CARDS } from '@/data/cards';
import { findCardDefinition } from '@/data/commanderCards';
import { getEffectiveKeywordText } from '@/logic/game';
import type { CommanderBracket } from '@/types/game';
import type { EventCategory } from '@/types/card';

export type KillRoute = 'damage' | 'poison' | 'commander' | 'combo';

export interface BrickWallGame {
  /** Mowu's turn on which the brick wall lost, or null if it survived maxTurns. */
  killTurn: number | null;
  route: KillRoute | null;
  /** Cards Mowu cast, with the turn and category, for interaction counts. */
  casts: { turn: number; category: EventCategory }[];
}

const PLAYER_LIFE = 40;

/** Highest "Toxic N" on an attacker (printed or granted), or 0. */
const toxicAmount = (keywordText: string): number =>
  Math.max(0, ...[...keywordText.matchAll(/Toxic (\d+)/gi)].map((m) => Number(m[1])));

export const simulateBrickWallGame = (
  bracket: CommanderBracket,
  commanderId: string | null,
  maxTurns = 25,
): BrickWallGame => {
  const store = useGameStore;
  const s = () => store.getState();

  s().startNewGame({
    bracket,
    startingOpponentHealth: 100_000, // the brick wall never damages Mowu
    startingPlayerLife: PLAYER_LIFE,
    disabledCommanders: [],
  });
  store.setState({
    opponentCommander: commanderId ? MOWU_COMMANDERS.find((c) => c.id === commanderId) ?? null : null,
    trackPlayer: true,
  });

  const casts: BrickWallGame['casts'] = [];
  let commanderDamage = 0;

  for (let i = 0; i < maxTurns; i++) {
    const turn = s().turn;

    // The brick wall's own turn: nothing. Then Mowu's turn.
    s().nextTurn();
    if (s().lossReason === 'combo') return { killTurn: turn, route: 'combo', casts };

    // Main phase: every planned card resolves (nothing gets countered)
    for (let guard = 0; guard < 20 && s().opponentTurnState?.phase === 'event'; guard++) {
      s().advanceOpponentPhase();
    }
    for (const c of s().opponentTurnState?.casts ?? []) {
      const def = findCardDefinition(c.cardId, EVENT_CARDS);
      if (def) casts.push({ turn, category: def.category });
    }

    // Combat: nothing is blocked, everything connects
    const turnState = s().opponentTurnState;
    if (turnState?.phase === 'combat') {
      const permanents = s().activePermanents;
      let damage = 0;
      let poison = 0;
      for (const a of turnState.attackers) {
        damage += a.power * a.count;
        const perm = permanents.find((p) => p.instanceId === a.instanceId);
        if (perm) poison += toxicAmount(getEffectiveKeywordText(perm, permanents)) * a.count;
        if (a.isCommander) commanderDamage += a.power;
      }
      if (damage) s().adjustPlayerLife(-damage);
      if (poison) s().adjustPoison(poison);
    }

    // Finish Mowu's turn
    for (let guard = 0; guard < 10 && s().turnPhase === 'opponent'; guard++) s().advanceOpponentPhase();

    if (s().poisonCounters >= 10) return { killTurn: turn, route: 'poison', casts };
    if (commanderDamage >= 21) return { killTurn: turn, route: 'commander', casts };
    if (s().playerLife <= 0) return { killTurn: turn, route: 'damage', casts };
  }

  return { killTurn: null, route: null, casts };
};
