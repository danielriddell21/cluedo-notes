// The buzz on every button. Android vibrates; an iPhone only buzzes when a real tap lands on a switch, so there each button gets an invisible one.
const KEY = 'cluedo-notes-haptics';
const VIBRATES = typeof navigator.vibrate === 'function';
const SWITCHES = !VIBRATES && 'switch' in HTMLInputElement.prototype;
export const CAN_BUZZ = VIBRATES || SWITCHES;

let on = true;
try {
  on = localStorage.getItem(KEY) !== 'off';
} catch {
  // a private window may not keep settings: haptics stay on
}
export const hapticsOn = () => on;

export function setHaptics(value: boolean) {
  on = value;
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    // not kept, but it still works until the app closes
  }
  addSwitches();
}

export function buzz(pattern: number | number[]) {
  if (VIBRATES && on) navigator.vibrate(pattern);
}

/** Call once. New buttons get their switch as they appear. */
export function startHaptics() {
  document.addEventListener('click', e => {
    if ((e.target as Element).closest?.('button')) buzz(8);
  }, true);
  if (!SWITCHES) return;
  addSwitches();
  new MutationObserver(addSwitches).observe(document.body, { childList: true, subtree: true });
}

function addSwitches() {
  if (!SWITCHES) return;
  if (!on) {
    document.querySelectorAll('.hp').forEach(x => x.remove());
    return;
  }
  for (const button of document.querySelectorAll('button')) {
    if (button.lastElementChild?.className !== 'hp') button.append(switchFor(button));
  }
}

function switchFor(button: HTMLButtonElement) {
  const label = document.createElement('label'), input = document.createElement('input');
  label.className = 'hp';
  label.setAttribute('aria-hidden', 'true');
  input.type = 'checkbox';
  input.tabIndex = -1;
  input.setAttribute('switch', '');
  // Let the switch flip first, then press the button: a button that redraws itself would lose the buzz.
  label.addEventListener('click', e => e.stopPropagation());
  input.addEventListener('change', () => { setTimeout(() => button.click()); });
  label.append(input);
  return label;
}
