// Search over everything the player can jump to. Pure: the palette supplies localized labels and the actions.
import {normalizeMapSearch} from './map-markers.js';

/**
 * Every word must match; a match at the start of the label beats one at the start of a word, then anywhere, then keywords.
 * @template {{label:string, keywords?:string}} T
 * @param {T[]} commands @param {string} query @param {number} [limit] @returns {T[]}
 */
export function searchCommands(commands, query, limit = 9) {
  const words = normalizeMapSearch(query).split(/\s+/).filter(Boolean);
  if (!words.length) return commands.slice(0, limit);
  const scored = [];
  commands.forEach((command, order) => {
    const label = normalizeMapSearch(command.label), extra = normalizeMapSearch(command.keywords || '');
    let score = 0;
    for (const word of words) {
      if (label.startsWith(word)) score += 6;
      else if (label.split(/[^\p{L}\p{N}]+/u).some(part => part.startsWith(word))) score += 4;
      else if (extra.split(/[^\p{L}\p{N}]+/u).some(part => part.startsWith(word))) score += 3;
      else if (label.includes(word) || extra.includes(word)) score += 1;
      else return;
    }
    scored.push({command, score, order});
  });
  return scored.sort((a, b) => b.score - a.score || a.order - b.order).slice(0, limit).map(s => s.command);
}
