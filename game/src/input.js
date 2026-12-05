// LetterLink input — keyboard, mouse and the round clock, all in one place.
import { startRound, submitWord, tick, useHint } from './state.js';
import { render } from './render.js';

/**
 * Wire the page to a state object and start the clock.
 * `onState` is called after every change so the page repaints.
 */
export function bindInput(state, onState) {
  const input = document.getElementById('word-input');
  let lastTick = performance.now();
  let timerId = null;

  function refresh() {
    render(state);
    onState(state);
  }

  function startClock() {
    stopClock();
    lastTick = performance.now();
    timerId = window.setInterval(() => {
      const now = performance.now();
      tick(state, (now - lastTick) / 1000);
      lastTick = now;
      refresh();
      if (state.screen !== 'play') stopClock();
    }, 100);
  }

  function stopClock() {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  document.getElementById('start-btn').addEventListener('click', () => {
    startRound(state, state.theme);
    input.value = '';
    input.focus();
    startClock();
    refresh();
  });

  document.getElementById('theme-picker').addEventListener('click', (event) => {
    const button = event.target.closest('[data-theme]');
    if (button) {
      state.theme = button.dataset.theme;
      refresh();
    }
  });

  document.getElementById('submit-btn').addEventListener('click', () => {
    if (submitWord(state, input.value)) input.value = '';
    input.focus();
    refresh();
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      if (submitWord(state, input.value)) input.value = '';
      refresh();
    }
  });

  document.getElementById('hint-btn').addEventListener('click', () => {
    const word = useHint(state);
    if (word) input.value = word;
    input.focus();
    refresh();
  });

  document.getElementById('again-btn').addEventListener('click', () => {
    startRound(state, state.theme);
    input.value = '';
    input.focus();
    startClock();
    refresh();
  });

  document.getElementById('menu-btn').addEventListener('click', () => {
    stopClock();
    state.screen = 'title';
    refresh();
  });

  return { startClock, stopClock, refresh };
}
