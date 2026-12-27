// The three editions of the board game and their cards.
export type EditionId = 'uk' | 'uk16' | 'us';
/** cats: suspects, weapons and rooms, in the order of the paper sheet */
export type Edition = { name: string; sub: string; cats: string[][] };

const WEAPONS = ['Candlestick', 'Dagger', 'Lead Piping', 'Revolver', 'Rope', 'Spanner'];
const ROOMS = ['Kitchen', 'Ballroom', 'Conservatory', 'Dining Room', 'Billiard Room', 'Library', 'Lounge', 'Hall', 'Study'];

export const EDITIONS: Record<EditionId, Edition> = {
  uk: {
    name: 'UK original',
    sub: 'Mrs White',
    cats: [['Miss Scarlett', 'Colonel Mustard', 'Mrs White', 'Reverend Green', 'Mrs Peacock', 'Professor Plum'], WEAPONS, ROOMS],
  },
  uk16: {
    name: 'UK 2016',
    sub: 'Dr Orchid',
    cats: [['Miss Scarlett', 'Colonel Mustard', 'Dr Orchid', 'Reverend Green', 'Mrs Peacock', 'Professor Plum'], WEAPONS, ROOMS],
  },
  us: {
    name: 'US Clue',
    sub: 'Mr Green',
    cats: [
      ['Miss Scarlet', 'Colonel Mustard', 'Mrs White', 'Mr Green', 'Mrs Peacock', 'Professor Plum'],
      ['Candlestick', 'Knife', 'Lead Pipe', 'Revolver', 'Rope', 'Wrench'],
      ROOMS,
    ],
  },
};
export const PAGES = ['Suspects', 'Weapons', 'Rooms'];
export const KINDS = ['Suspect', 'Weapon', 'Room'];
/** cards held by the players: 21, less the 3 in the envelope */
export const DEALT = 18;

export type Card = { id: number; kind: number; at: number; name: string };
/** The cards of an edition by category. A card's id is its place in the whole list. */
export function cardsOf(edition: EditionId): Card[][] {
  let id = 0;
  return EDITIONS[edition].cats.map((list, kind) => list.map((name, at) => ({ id: id++, kind, at, name })));
}
