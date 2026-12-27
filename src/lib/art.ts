// Card art: original 48x64 drawings of every suspect, weapon and room, and the back of a card.
import type { EditionId } from './editions.ts';

const PAWN = [['#d42a3a','#4d0f1b'],['#e2a92a','#4b3510'],['#fbf6e9','#4d4a4e'],['#2f9a5a','#123a28'],['#3271bd','#132c4d'],['#8a49a6','#321741']];
const bg = (a: string, b: string) => `<path fill="${a}" d="M0 0h48v64H0z"/><path fill="${b}" d="M0 46h48v18H0z"/>`;
const pawn = ([c, d]: string[]) => bg(d,"#1c0d0c")+`<path fill="#fff" opacity=".13" d="M17 0h14l15 64H2z"/><ellipse cx="24" cy="52" rx="16" ry="4" fill="#000" opacity=".45"/><path fill="${c}" d="M10 52q0-6 7-9 4-7 4-13h6q0 6 4 13 7 3 7 9z"/><path fill="${c}" d="M17 27h14v4H17z"/><circle cx="24" cy="19" r="9" fill="${c}"/><path fill="#000" opacity=".22" d="M24 52h14q0-6-7-9-4-7-4-13h4v-3h-3a9 9 0 0 0-1-16q5 12-3 18z"/><circle cx="20.500" cy="15.500" r="2.500" fill="#fff" opacity=".6"/>`;
const cloth = bg("#1d4a3c","#143529")+`<ellipse cx="24" cy="32" rx="21" ry="19" fill="#2f6b57"/>`;
const TOOL = [
  `<path fill="#ffd36b" d="M24 9q7 8 0 13-7-5 0-13z"/><path fill="#fff6d8" d="M21 22h6v10h-6z"/><path fill="#d9a441" d="M16 32h16l-3 5h-3v9q8 1 9 6H13q1-5 9-6v-9h-3z"/><path fill="#8f641f" d="M24 32h8l-3 5h-3v9q8 1 9 6H24z"/>`,
  `<path fill="#eef2f3" d="M24 8l5 9v20H19V17z"/><path fill="#98a6ab" d="M24 8l5 9v20h-5z"/><path fill="#d9a441" d="M13 37h22v4H13z"/><path fill="#6b2a1c" d="M21 41h6v11h-6z"/><circle cx="24" cy="54" r="3.500" fill="#d9a441"/>`,
  `<path fill="none" stroke="#6d7a80" stroke-width="9" d="M10 48L31 23l7 6"/><path fill="none" stroke="#a9b7bc" stroke-width="3" d="M9 46L30 21"/><path stroke="#4e595e" stroke-width="12" d="M8 50l4-5M28 26.500l4-5M36 27.500l4 3.500"/>`,
  `<path fill="#a9b7bc" d="M6 21h30v7H6z"/><path fill="#6d7a80" d="M6 25h30v3H6zM22 19h13v13H22z"/><path fill="#cfd9dc" d="M24 21h9v3h-9zM24 26h9v2h-9z"/><path fill="#7a3a20" d="M33 24h6q4 10 5 23h-9q-1-9-6-15z"/><path fill="none" stroke="#6d7a80" stroke-width="2.500" d="M22 32q1 8 9 7"/>`,
  `<g fill="none" stroke="#d3ab6c" stroke-width="5"><ellipse cx="24" cy="26" rx="14" ry="9"/><ellipse cx="24" cy="32" rx="14" ry="9"/><ellipse cx="24" cy="38" rx="14" ry="9"/><path d="M37 38q5 6-2 14"/></g><g fill="none" stroke="#8d6733" stroke-width="1.500" stroke-dasharray="3 4"><ellipse cx="24" cy="26" rx="14" ry="9"/><ellipse cx="24" cy="32" rx="14" ry="9"/><ellipse cx="24" cy="38" rx="14" ry="9"/></g>`,
  `<path fill="#b9c5c9" d="M20 28h8v24q-4 4-8 0z"/><path fill="#7f8d92" d="M24 28h4v24q-2 2-4 2z"/><path fill="#b9c5c9" d="M14 9q-6 8 0 15 5 6 10 6t10-6q6-7 0-15l-5 3v8l-5 3-5-3v-8z"/><path fill="#7f8d92" d="M34 9q6 8 0 15-5 6-10 6v-7l5-3v-8z"/>`].map(x=>cloth+x);
const BOOKS = ['#b3202c', '#e0bd72', '#2f7a45', '#3271bd', '#efe4c8', '#8a49a6', '#b5542f'];
const shelf = (y: number, k: number) => {
  const books = BOOKS.map((_, i) => `<path fill="${BOOKS[(i + k * 3) % 7]}" d="M${4 + i * 6} ${y - (i + k) % 3}h5v${13 + (i + k) % 3}h-5z"/>`);
  return `${books.join("")}<path fill="#7d4a28" d="M2 ${y + 13}h44v3H2z"/>`;
};
const ROOM = [
  bg("#d8c79c","#8a4a35")+`<path stroke="#b9a478" d="M0 14h48M0 28h48M12 0v46M36 0v46"/><path fill="#2b2f33" d="M8 32h32v24H8z"/><path fill="#f08a35" d="M14 41h20v10H14z"/><path fill="#b5542f" d="M13 19h22v13H13z"/><path fill="#7d351c" d="M26 19h9v13h-9zM11 17h26v3H11z"/><path fill="none" stroke="#fff" stroke-width="2" opacity=".8" d="M20 13q-3-4 0-8M28 13q-3-4 0-8"/>`,
  bg("#6a2140","#c89a5b")+`<path fill="#4a1029" d="M0 0h9q3 26-5 46H0zM48 0h-9q-3 26 5 46h4z"/><path stroke="#e0bd72" stroke-width="2" d="M24 0v12"/><path fill="none" stroke="#e0bd72" stroke-width="2.500" d="M11 20q0 8 13 8t13-8M24 12v16"/><path fill="#fff1b8" d="M11 10q4 5 0 9-4-4 0-9zM24 8q4 5 0 9-4-4 0-9zM37 10q4 5 0 9-4-4 0-9z"/><path fill="#e3c187" d="M24 46l12 18H12z"/>`,
  bg("#8fc3c0","#55694a")+`<path fill="none" stroke="#f4f1e2" stroke-width="2" d="M3 46V20Q24-8 45 20v26M17 5v41M31 5v41M3 24h42"/><path fill="#2f7a45" d="M24 48Q8 40 9 24q13 5 15 18 2-15 15-20 2 18-15 26z"/><path fill="#1f5a33" d="M24 48q-7-14 0-28 7 14 0 28z"/><path fill="#b5542f" d="M15 46h18l-3 13H18z"/>`,
  bg("#7a2a22","#3f1d14")+`<path fill="#e0bd72" d="M15 5h18v15H15z"/><path fill="#3c6a63" d="M17 7h14v11H17z"/><path fill="#fff6d8" d="M12 26h3v10h-3zM33 26h3v10h-3z"/><path fill="#ffd36b" d="M13.500 20q3 3 0 6-3-3 0-6zM34.500 20q3 3 0 6-3-3 0-6z"/><path fill="#f5eedc" d="M3 36h42l-2 10H5z"/><path fill="#6b3a1f" d="M8 46h5v14H8zM35 46h5v14h-5z"/><ellipse cx="24" cy="38" rx="7" ry="2" fill="#a9b7bc"/>`,
  bg("#2b3a4a","#4a2a1a")+`<path fill="#1f7a4a" d="M12 8h24l-2 9H14z"/><path fill="#ffe9a6" opacity=".25" d="M14 17h20l12 17H2z"/><path fill="#6b3a1f" d="M1 32h46v12H1zM5 44h6v15H5zM37 44h6v15h-6z"/><path fill="#25945a" d="M5 32h38v6H5z"/><circle cx="15" cy="32" r="3.500" fill="#d42a3a"/><circle cx="25" cy="33" r="3.500" fill="#fff"/><circle cx="34" cy="32" r="3.500" fill="#e2a92a"/>`,
  bg('#4a2715','#2f170c') + [8, 25, 42].map((y, k) => shelf(y, k)).join(''),
  bg("#35574f","#5a3220")+`<path fill="#e0bd72" d="M35 8h8l3 10H32z"/><path stroke="#e0bd72" stroke-width="2" d="M39 18v36"/><path fill="#a32a37" d="M9 20q0-6 13-6t13 6v22H9z"/><path fill="#7d1b28" d="M4 32q5-4 8 1v9h20v-9q3-5 8-1v20H4z"/><path fill="#c5424f" d="M12 38h20v6H12z"/><path fill="#2a1712" d="M7 52h4v6H7zM33 52h4v6h-4z"/>`,
  bg("#a98a55","#5a2a1c")+`<path fill="#3d1c10" d="M14 6q10-8 20 0v52H14z"/><path fill="#5f3018" d="M17 26h14v28H17z"/><circle cx="24" cy="15" r="8" fill="#f7ecd6"/><path stroke="#2a1712" stroke-width="1.800" fill="none" d="M24 9.500V15l4 2.500"/><path stroke="#e0bd72" stroke-width="1.500" d="M24 27v16"/><circle cx="24" cy="45" r="4" fill="#e0bd72"/>`,
  bg("#2f4a3c","#3a2114")+`<path fill="#1f7a4a" d="M12 17q0-7 11-7t11 7z"/><path fill="#ffe9a6" opacity=".35" d="M12 17h22l7 18H5z"/><path fill="#d9a441" d="M22 17h2v16h-2zM17 32h12v3H17z"/><path fill="#7d4a28" d="M2 35h44v6H2z"/><path fill="#5f3018" d="M5 41h13v19H5zM30 41h13v19H30z"/><path fill="#f7ecd6" d="M31 31l10-1 1 4-10 1z"/><path fill="#e0bd72" d="M10 47h3v2h-3zM35 47h3v2h-3z"/>`];
export const BACK = `<path fill="var(--acc)" d="M0 0h48v64H0z"/><path fill="none" stroke="var(--brass)" stroke-width="1.500" d="M4 4h40v56H4zM24 9l15 23-15 23L9 32z"/><text x="24" y="42" text-anchor="middle" font-family="Limelight,Georgia,serif" font-size="28" fill="var(--brass)">?</text>`;

const ORCHID = ['#e58fbd', '#52203a'];

/** The drawing on a card, for the inside of an <svg>: see Art.svelte. */
export function scene(kind: number, at: number, edition: EditionId): string {
  if (kind === 0) return pawn(edition === 'uk16' && at === 2 ? ORCHID : PAWN[at]);
  return kind === 1 ? TOOL[at] : ROOM[at];
}
