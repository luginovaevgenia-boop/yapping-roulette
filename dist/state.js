import { topics, directions, topicsForDirection } from './topics.js?v=topics-20261204';
export const STORAGE_KEY = 'yapping-roulette:v1';
export const MAX_SPINS = 3;
export const localDate = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
export const freshState = (date = localDate()) => ({ version: 1, date, drawn: [], selected: null, direction: null });
export function normalizeState(raw, date = localDate()) {
  if (!raw || raw.version !== 1 || raw.date !== date || !Array.isArray(raw.drawn)) return freshState(date);
  const validIds = new Set(topics.map(topic => topic.id));
  const drawn = [...new Set(raw.drawn.filter(id => Number.isInteger(id) && validIds.has(id)))].slice(0, MAX_SPINS);
  return { version: 1, date, drawn, selected: drawn.includes(raw.selected) ? raw.selected : null, direction: Object.hasOwn(directions, raw.direction) ? raw.direction : null };
}
export function drawTopic(state, random = Math.random) {
  if (state.drawn.length >= MAX_SPINS) return null;
  const available = topicsForDirection(state.direction).filter(topic => !state.drawn.includes(topic.id));
  if (!available.length) return null;
  return available[Math.min(available.length-1, Math.floor(random() * available.length))];
}

// A newly revealed topic must stay visible even when an earlier topic is selected.
export const resultTopicId = (state, revealedId) => state.drawn.includes(revealedId)
  ? revealedId : state.selected || state.drawn.at(-1);
