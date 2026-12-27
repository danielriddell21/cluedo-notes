// Finds the best accusation away from the page, which can take a second or two on a phone.
import { bestTrio } from './solver.ts';

export type Question = { key: string; ask: Parameters<typeof bestTrio> };

addEventListener('message', (e: MessageEvent<Question>) => {
  const { key, ask } = e.data;
  postMessage({ key, ...bestTrio(...ask) });
});
