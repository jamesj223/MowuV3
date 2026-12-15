export type CommanderBracket = 'b1' | 'b2' | 'b3' | 'b4' | 'b5' | 'custom' | 'off';

export type WinReason = 'life' | 'poison' | 'commander_damage';

/** How a game was lost: Archmage's combo resolved, or the player conceded. */
export type LossReason = 'combo' | 'conceded';

export interface BracketConfig {
  id: CommanderBracket;
  name: string;
  tag: string;
  /** Short summary for compact UI (picker cards, tooltips). Our own wording. */
  description: string;
  /** Display text for the turn expectation, e.g. "~9 turns". */
  targetTurns: string;
  /**
   * Official expectation: "Around N turns of setup before losing" (Dec 2026).
   * null = no expectation (Unlimited: "Games could end on any turn"; custom, off).
   */
  expectedTurns: number | null;
  /** Official turn wording, verbatim. */
  turnExpectation: string;
  /** Official "Players expect" text, verbatim. Empty for custom/off. */
  expectations: string[];
  /** Official deck restrictions ("Unless agreed upon"), verbatim. */
  restrictions: string[];
  /** Official "The difference is …" step to the next bracket. */
  differenceToNext?: string;
  /** Official grouping: expressive (1–3) or competitive (4–5) deck building. */
  style?: 'expressive' | 'competitive';
  eventFrequency: number;  // turns between events (game tuning, not official)
  badgeColor: string;
}

/** Restrictions shared by Brackets 1 and 2 (verbatim). */
const NO_GC_RESTRICTIONS = [
  'No Game Changers',
  '0–1 Intentional Extra Turns',
  'No Two-Card Combos that create a loop, lock, or win',
  'No Mass Land Denial',
];

/**
 * Bracket names, "players expect" text, turn expectations, restrictions and
 * "the difference is" steps are quoted from Wizards of the Coast's Commander
 * Brackets beta graphic of December 14, 2026 (see ADR-026). Wizards calls
 * these baseline expectations for pregame conversation, not hard rules.
 * `description` is our own one-line summary; `eventFrequency` is app tuning.
 */
export const COMMANDER_BRACKETS: Record<CommanderBracket, BracketConfig> = {
  b1: {
    id: 'b1',
    name: 'Bracket 1: Exhibition',
    tag: 'B1: Exhibition',
    description: 'Thematic decks; flavour over power. Rule of cool.',
    targetTurns: '~9 turns',
    expectedTurns: 9,
    turnExpectation: 'Around 9 turns of setup before losing.',
    expectations: [
      'Flexible format rules, guided by the “rule of cool” as agreed upon by the table.',
      'Thematic decks that intentionally sacrifice power to maintain maximum flavor, novelty, or entertainment.',
    ],
    restrictions: NO_GC_RESTRICTIONS,
    differenceToNext: 'Synergy',
    style: 'expressive',
    eventFrequency: 6,
    badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40',
  },
  b2: {
    id: 'b2',
    name: 'Bracket 2: Battlecruiser',
    tag: 'B2: Battlecruiser',
    description: 'Low-pressure, proactive games. Telegraphed, incremental wins.',
    targetTurns: '~8 turns',
    expectedTurns: 8,
    turnExpectation: 'Around 8 turns of setup before losing.',
    expectations: [
      'Low-pressure, proactive gameplay that showcases each deck. Players build with creativity and mutual enjoyment in mind.',
      'Incremental win conditions, telegraphed over several turns.',
    ],
    restrictions: NO_GC_RESTRICTIONS,
    differenceToNext: 'Game Changers',
    style: 'expressive',
    eventFrequency: 4,
    badgeColor: 'bg-sky-500/20 text-sky-400 border-sky-500/40',
  },
  b3: {
    id: 'b3',
    name: 'Bracket 3: Clash',
    tag: 'B3: Clash',
    description: 'Consistent game plans, regular disruption. Wins in a turn or two.',
    targetTurns: '~7 turns',
    expectedTurns: 7,
    turnExpectation: 'Around 7 turns of setup before losing.',
    expectations: [
      'Dynamic, splashy gameplay, featuring decks with consistent game plans and regular disruption.',
      'Archetypal win conditions, capable of converting a strong board into a win in a turn or two.',
    ],
    restrictions: [
      '0–3 Game Changers, not from Permanent Fast Mana category',
      '0–1 Intentional Extra Turns',
      'No Two-Card Combos that create a loop, lock, or win',
      'No Mass Land Denial',
    ],
    differenceToNext: 'Fast Mana',
    style: 'expressive',
    eventFrequency: 3,
    badgeColor: 'bg-amber-500/20 text-amber-400 border-amber-500/40',
  },
  b4: {
    id: 'b4',
    name: 'Bracket 4: High-Power',
    tag: 'B4: High-Power',
    description: 'Explosive threats, incisive disruption. Abrupt wins.',
    targetTurns: '~5 turns',
    expectedTurns: 5,
    turnExpectation: 'Around 5 turns of setup before losing.',
    expectations: [
      'Explosive, powerful gameplay full of potent threats, incisive disruption, and protection.',
      'Abrupt win conditions that can achieve victory from little to no prior board position.',
    ],
    restrictions: ['0–6 Game Changers, up to three from Permanent Fast Mana category', 'No Mass Land Denial'],
    differenceToNext: 'No Restrictions',
    style: 'competitive',
    eventFrequency: 2,
    badgeColor: 'bg-orange-500/20 text-orange-400 border-orange-500/40',
  },
  b5: {
    id: 'b5',
    name: 'Bracket 5: Unlimited',
    tag: 'B5: Unlimited',
    description: 'Fast, intricate, turbo-charged. Includes cEDH.',
    targetTurns: 'Any turn',
    expectedTurns: null,
    turnExpectation: 'Games could end on any turn.',
    expectations: [
      'Fast, intricate gameplay with thin margins for error. Players prioritize victory over all else.',
      'Turbo-charged decks designed to perform under any circumstances.',
    ],
    restrictions: [
      'No deck restrictions',
      'If you want to play Commander at its most competitive, consider cEDH: decks are meticulously designed to battle in a metagame with only the best cards and strategies.',
    ],
    style: 'competitive',
    eventFrequency: 1,
    badgeColor: 'bg-rose-500/20 text-rose-400 border-rose-500/40',
  },
  custom: {
    id: 'custom',
    name: 'Custom Frequency',
    tag: 'Custom',
    description: 'User-configured turn frequency for events.',
    targetTurns: 'Custom',
    expectedTurns: null,
    turnExpectation: '',
    expectations: [],
    restrictions: [],
    eventFrequency: 4,
    badgeColor: 'bg-purple-500/20 text-purple-400 border-purple-500/40',
  },
  off: {
    id: 'off',
    name: 'Events Off',
    tag: 'Solitaire',
    description: 'Standard goldfish with no opponent events.',
    targetTurns: 'N/A',
    expectedTurns: null,
    turnExpectation: '',
    expectations: [],
    restrictions: [],
    eventFrequency: 0,
    badgeColor: 'bg-neutral-800 text-neutral-400 border-neutral-700',
  },
};

export interface GameSettings {
  startingOpponentHealth: number; // default: 120 (for 3-opponent pod) or 40
  startingPlayerLife: number;     // default: 40 (for player)
  bracket: CommanderBracket;      // default: 'b2'
  customEventFrequency: number;   // when bracket is 'custom'
  trackPlayer: boolean;           // show player life
  trackPlayerPoison: boolean;     // show player poison (default: false)
  trackPlayerCommanderDamage: boolean; // show player commander damage (default: false)
  trackOpponentPoison: boolean;   // show 3 opponent poison tracks (default: false)
  trackOpponentCommanderDamage: boolean; // show 3 opponent commander damage tracks (default: false)
  disabledCommanders: string[];   // Mowu commander ids the player switched off
}

export interface TurnSnapshot {
  turn: number;
  damageThisTurn: number;
  opponentHealth: number;
  totalDamage: number;
  timestamp: number;
}

export interface MatchRecord {
  id: string;
  deckName: string;
  turns: number;
  startingHealth: number;
  finalHealth: number;
  damageDealt: number;
  bracket: CommanderBracket;
  winReason?: WinReason;           // only set for wins
  timestamp: string;
  eventCount: number;
  won: boolean;                    // false = conceded / lost
  lossReason?: LossReason;         // only set for losses
  commanderId?: string;            // which Mowu was faced (absent: generic opponent / older records)
  commanderName?: string;
}

export interface DeckProfile {
  id: string;
  name: string;
  commander?: string;
  bracket?: CommanderBracket;
  colors?: string[]; // W, U, B, R, G
  notes?: string;
  createdAt: string;
}
