// The short message at the bottom of the screen.
class Toast {
  text = $state('');
  #timer = 0;

  say(text: string) {
    this.text = text;
    clearTimeout(this.#timer);
    this.#timer = window.setTimeout(() => { this.text = ''; }, 2800);
  }
}

export const toast = new Toast();
