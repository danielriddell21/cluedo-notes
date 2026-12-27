// The short message at the bottom of the screen.
class Toast {
  text = $state('');
  #timer: ReturnType<typeof setTimeout> | undefined;

  say(text: string) {
    this.text = text;
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => { this.text = ''; }, 2800);
  }
}

export const toast = new Toast();
