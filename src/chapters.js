// Chapters give the standing tiers a storyline: one per tier, each with objectives drawn from the achievement rules.
import {ACHIEVEMENTS} from './achievements.js';
import {TIERS, standing} from './valuation.js';

export const CHAPTERS = [
  {name: 'Cất cánh', story: 'Hai máy bay, một hub và một giấc mơ. Mở tuyến đầu tiên và giữ cho hãng có lãi.', goals: ['first-route', 'first-week']},
  {name: 'Vươn ra khu vực', story: 'Tên hãng bắt đầu được nhắc tới. Phủ thêm tuyến và lớn dần đội bay.', goals: ['routes-5', 'fleet-5']},
  {name: 'Hãng quốc gia', story: 'Cả nước đã bay cùng bạn. Mở hub thứ hai và nối dài mạng lưới.', goals: ['hub-2', 'routes-15']},
  {name: 'Xuyên lục địa', story: 'Thân rộng vào đội hình. Mỗi ngày là một phép thử về quy mô.', goals: ['fleet-10', 'day-1m']},
  {name: 'Toàn cầu', story: 'Bản đồ thế giới phủ màu hãng bạn. Giữ vững ngôi đầu.', goals: ['pax-1m']},
];

/** Current chapter with its objectives and whether each is met. */
export function chapterStatus(game, types) {
  const s = standing(game, types), index = TIERS.indexOf(s.tier), chapter = CHAPTERS[index];
  const goals = chapter.goals.map(id => { const a = ACHIEVEMENTS.find(x => x.id === id); let done = false; try { done = a.test(game); } catch { done = false; } return {id, label: a.goal, done}; });
  if (s.next) goals.push({id: 'tier', label: s.next.name, done: false, tier: true, progress: s.progress});
  return {index, number: index + 1, total: CHAPTERS.length, ...chapter, goals, next: s.next};
}
