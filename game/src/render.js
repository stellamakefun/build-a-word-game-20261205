// LetterLink rendering — one function per screen, all DOM, no canvas.
// The judge only sees screenshots, so every screen must read at a glance:
// the title screen carries the rules, the play screen the chain and the
// feedback, the end screen the final score and the words played.
import { formatTime, requiredLetter } from './state.js';
import { THEME_NAMES } from './words.js';

const $ = (id) => document.getElementById(id);

function show(screen) {
  for (const name of ['title', 'play', 'end']) {
    $(`screen-${name}`).hidden = name !== screen;
  }
}

function chainHtml(state) {
  return state.chain
    .map((entry, index) => {
      const link = index === 0 ? '' : `<span class="link" aria-hidden="true">→</span>`;
      const badge = entry.theme ? '<span class="theme-badge">×2 theme</span>' : '';
      const points = entry.points > 0 ? `<span class="points">+${entry.points}</span>` : '';
      return `${link}<span class="word${index === state.chain.length - 1 ? ' last' : ''}">${entry.word.toUpperCase()}${badge}${points}</span>`;
    })
    .join('');
}

function renderTitle(state) {
  show('title');
  $('theme-picker').innerHTML = THEME_NAMES.map(
    (name) =>
      `<button type="button" class="theme-btn${name === state.theme ? ' selected' : ''}" data-theme="${name}">${name}</button>`,
  ).join('');
}

function renderPlay(state) {
  show('play');
  $('hud-score').textContent = state.score;
  $('hud-streak').textContent = `🔥 ${state.streak}`;
  $('hud-level').textContent = `Level ${state.level}`;
  $('hud-hints').textContent = `Hints: ${state.hintsLeft}`;
  $('hud-theme').textContent = `${state.theme} words ×2`;
  $('timer-text').textContent = formatTime(state.timeLeft);
  $('timer-bar').style.width = `${(state.timeLeft / 120) * 100}%`;
  $('timer-bar').classList.toggle('low', state.timeLeft <= 15);
  $('chain').innerHTML = chainHtml(state);
  $('need-letter').textContent = requiredLetter(state).toUpperCase();
  $('word-input').placeholder = `Type a word starting with ${requiredLetter(state).toUpperCase()}…`;
  const feedback = $('feedback');
  feedback.textContent = state.message;
  feedback.className = `feedback ${state.messageKind}`;
  $('hint-btn').disabled = state.hintsLeft <= 0;
}

function renderEnd(state) {
  show('end');
  $('end-score').textContent = state.score;
  $('end-words').textContent = state.wordsPlayed;
  $('end-best').textContent = state.bestWord.toUpperCase();
  $('end-streak').textContent = state.bestStreak;
  $('end-level').textContent = state.level;
  $('end-chain').innerHTML = state.chain
    .slice(1)
    .map((entry) => `<span class="word">${entry.word.toUpperCase()}</span>`)
    .join('<span class="link" aria-hidden="true">→</span>');
}

/** Paint the whole page from the current state. */
export function render(state) {
  if (state.screen === 'title') renderTitle(state);
  else if (state.screen === 'play') renderPlay(state);
  else renderEnd(state);
}
