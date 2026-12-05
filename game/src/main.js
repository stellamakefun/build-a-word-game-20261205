// LetterLink bootstrap — normal play, plus deterministic screenshot scenes.
//
// ?shot=start shows the how-to-play screen, ?shot=play a round in progress
// and ?shot=end the end of a round. Each scene is the real game state, built
// by playing the real rules forward, so a screenshot is what a short game
// really looks like — the same seed always gives the same frame.
import { createGame, startRound, submitWord } from './state.js';
import { render } from './render.js';
import { bindInput } from './input.js';

const state = createGame();
const controls = bindInput(state, () => {});

/** The mid-round scene: a real chain of eleven words, theme Animals. */
function playScene() {
  startRound(state, 'Animals', 'apple');
  for (const word of ['elephant', 'tiger', 'rat', 'tulip', 'peach', 'harp', 'piano', 'owl', 'lion', 'nest']) {
    submitWord(state, word);
  }
  state.timeLeft = 87;
  const last = state.chain[state.chain.length - 1];
  state.message = `${last.word.toUpperCase()} accepted! +${last.points}`;
  state.messageKind = 'good';
  document.getElementById('word-input').value = 'toucan';
}

/** The end-of-round scene: the same chain, played to the final whistle. */
function endScene() {
  startRound(state, 'Animals', 'apple');
  for (const word of ['elephant', 'tiger', 'rat', 'tulip', 'peach', 'harp', 'piano', 'owl', 'lion', 'nest', 'toucan', 'nightingale', 'eagle']) {
    submitWord(state, word);
  }
  state.timeLeft = 0;
  state.screen = 'end';
}

const shot = new URLSearchParams(window.location.search).get('shot');
if (shot === 'play') playScene();
else if (shot === 'end') endScene();
else if (shot === 'start') state.screen = 'title';

render(state);
document.getElementById('word-input').focus();
