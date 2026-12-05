// LetterLink rules — one small state machine, no DOM here so the rules are testable.
//
// The twist: every word must start with the last letter of the previous word.
// Any word in the dictionary counts, but a word that matches the round's theme
// scores double. Each valid word adds 4 seconds, streaks build a bonus, and a
// level is earned every 5 words.
import { DICTIONARY, THEME_SETS, THEME_NAMES, randomSeedWord, suggestWord } from './words.js';

export const ROUND_SECONDS = 120;
export const TIME_BONUS_SECONDS = 4;
export const HINTS_PER_ROUND = 3;
export const MIN_WORD_LENGTH = 3;
export const WORDS_PER_LEVEL = 5;

/** A fresh game waiting on the title screen. */
export function createGame() {
  return {
    screen: 'title', // 'title' | 'play' | 'end'
    theme: THEME_NAMES[0],
    chain: [], // { word, theme, points } in play order; chain[0] is the seed word
    used: new Set(),
    score: 0,
    streak: 0,
    bestStreak: 0,
    level: 1,
    timeLeft: ROUND_SECONDS,
    hintsLeft: HINTS_PER_ROUND,
    message: '',
    messageKind: '', // '' | 'good' | 'bad'
    bestWord: '',
    wordsPlayed: 0,
  };
}

/** The letter the next word must start with ('' on the title screen). */
export function requiredLetter(state) {
  if (state.chain.length === 0) return '';
  return state.chain[state.chain.length - 1].word.slice(-1);
}

/** Points for a word before the streak bonus is added. */
export function basePoints(word, isThemeWord) {
  return word.length * 10 * (isThemeWord ? 2 : 1);
}

/** Start a round on a theme. `seed` overrides the random seed word (used by shots). */
export function startRound(state, theme, seed) {
  const first = seed ?? randomSeedWord(theme);
  state.screen = 'play';
  state.theme = theme;
  state.chain = [{ word: first, theme: false, points: 0 }];
  state.used = new Set([first]);
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.level = 1;
  state.timeLeft = ROUND_SECONDS;
  state.hintsLeft = HINTS_PER_ROUND;
  state.message = `Seed word: ${first.toUpperCase()} — your word must start with ${first.slice(-1).toUpperCase()}.`;
  state.messageKind = '';
  state.bestWord = first;
  state.wordsPlayed = 0;
}

/**
 * Try to play `raw`. Returns true when the word was accepted.
 * Rejection reasons are written to state.message so the player sees why.
 */
export function submitWord(state, raw) {
  if (state.screen !== 'play') return false;
  const word = raw.trim().toLowerCase();
  const need = requiredLetter(state);
  if (word.length < MIN_WORD_LENGTH) {
    state.message = `Too short — words need at least ${MIN_WORD_LENGTH} letters.`;
    state.messageKind = 'bad';
    return false;
  }
  if (word[0] !== need) {
    state.message = `"${word.toUpperCase()}" does not start with ${need.toUpperCase()}.`;
    state.messageKind = 'bad';
    return false;
  }
  if (state.used.has(word)) {
    state.message = `"${word.toUpperCase()}" was already played this round.`;
    state.messageKind = 'bad';
    return false;
  }
  if (!DICTIONARY.has(word)) {
    state.message = `"${word.toUpperCase()}" is not in the word list — try another.`;
    state.messageKind = 'bad';
    return false;
  }
  const isThemeWord = THEME_SETS[state.theme].has(word);
  const streakBonus = state.streak * 5;
  const points = basePoints(word, isThemeWord) + streakBonus;
  state.chain.push({ word, theme: isThemeWord, points });
  state.used.add(word);
  state.score += points;
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  state.wordsPlayed += 1;
  if (word.length > state.bestWord.length) state.bestWord = word;
  state.level = Math.floor(state.wordsPlayed / WORDS_PER_LEVEL) + 1;
  state.timeLeft = Math.min(ROUND_SECONDS, state.timeLeft + TIME_BONUS_SECONDS);
  state.message = isThemeWord
    ? `${word.toUpperCase()} is a ${state.theme} word — double points! +${points}`
    : `${word.toUpperCase()} accepted! +${points}`;
  state.messageKind = 'good';
  return true;
}

/** Spend one hint: reveal a valid word for the required letter. */
export function useHint(state) {
  if (state.screen !== 'play' || state.hintsLeft <= 0) return null;
  const word = suggestWord(requiredLetter(state), state.used);
  if (word === null) {
    state.message = 'No word left for that letter — the chain is stuck!';
    state.messageKind = 'bad';
    return null;
  }
  state.hintsLeft -= 1;
  state.message = `Hint: try ${word.toUpperCase()} (theme words score double).`;
  state.messageKind = '';
  return word;
}

/** Advance the clock by dt seconds; the round ends at zero. */
export function tick(state, dt) {
  if (state.screen !== 'play') return;
  state.timeLeft -= dt;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    state.screen = 'end';
    state.message = '';
  }
}

/** mm:ss for the timer display. */
export function formatTime(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}
