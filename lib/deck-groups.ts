// Deck library grouping — derived entirely from the existing card catalog in
// lib/tarot-cards.ts without cloning or decorating all 78 card objects.
import { MAJOR_ARCANA, MINOR_ARCANA } from './tarot-cards';
import type { Card, Suit } from './tarot-cards';

export type DeckGroupId = 'major' | Suit;

export type DeckCard = Card;

export interface DeckGroup {
  id: DeckGroupId;
  cn: string;
}

const majors: DeckCard[] = MAJOR_ARCANA;
const bySuit = (suit: Suit): DeckCard[] =>
  MINOR_ARCANA.filter((card) => card.arcana === 'minor' && card.suit === suit);

// Grouped cards keyed by tab id.
export const DECK: Record<DeckGroupId, DeckCard[]> = {
  major: majors,
  cups: bySuit('cups'),
  pentacles: bySuit('pentacles'),
  swords: bySuit('swords'),
  wands: bySuit('wands'),
};

// Tab metadata — order matters (drives the tab strip).
export const DECK_GROUPS: DeckGroup[] = [
  { id: 'major', cn: '大牌' },
  { id: 'cups', cn: '聖杯' },
  { id: 'pentacles', cn: '錢幣' },
  { id: 'swords', cn: '寶劍' },
  { id: 'wands', cn: '權杖' },
];
