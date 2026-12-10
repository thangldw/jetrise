// Daily dilemmas: about one day in three a deterministic two-option decision appears. Effects are immediate
// (cash and aircraft wear), so nothing is pending in the save; answered days are kept in gameplay.choices.
import {startingCapital} from './valuation.js';

const hash = (n, s) => { let h = 2166136261 ^ n; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const unit = s => startingCapital(s) / 1000; // 0.1% of starting capital

export const DILEMMAS = [
  {id: 'early-check', title: 'Kỹ sư đề xuất kiểm tra sớm', text: 'Kiểm tra toàn đội bay hôm nay giảm hao mòn, nhưng tốn chi phí ngay.',
    options: [{key: 'accept', label: 'Kiểm tra ngay', cash: -4, wearAll: -5}, {key: 'decline', label: 'Để lịch cũ'}]},
  {id: 'bulk-deal', title: 'Đại lý lữ hành muốn mua vé số lượng lớn', text: 'Nhận tiền ngay, nhưng phải bay thêm chuyến bổ sung làm máy bay hao mòn.',
    options: [{key: 'accept', label: 'Bán lô vé', cash: 6, wearAll: 3}, {key: 'decline', label: 'Từ chối'}]},
  {id: 'charter', title: 'Đội bóng thuê chuyến bay riêng', text: 'Hợp đồng charter trả cao, một máy bay sẽ hao mòn mạnh.',
    options: [{key: 'accept', label: 'Nhận charter', cash: 9, wearOne: 8}, {key: 'decline', label: 'Từ chối'}]},
  {id: 'staff-bonus', title: 'Công đoàn đề nghị thưởng nóng', text: 'Thưởng cho tổ bay giúp họ cẩn thận hơn: máy bay ít hao mòn hơn.',
    options: [{key: 'accept', label: 'Chi thưởng', cash: -3, wearAll: -3}, {key: 'decline', label: 'Để sau'}]},
  {id: 'ad-campaign', title: 'Hãng quảng cáo chào chiến dịch 5 ngày', text: 'Quảng cáo phủ khắp các thành phố trong mạng bay, kéo thêm khách.',
    options: [{key: 'accept', label: 'Chạy quảng cáo', cash: -5, boost: {days: 5, factor: 1.08}}, {key: 'decline', label: 'Bỏ qua'}]},
  {id: 'price-war', title: 'Đối thủ bất ngờ giảm giá vé', text: 'Giảm theo thì tốn tiền nhưng giữ khách; đứng yên thì mất một phần khách vài ngày.',
    options: [{key: 'accept', label: 'Khuyến mãi theo', cash: -3, boost: {days: 4, factor: 1.05}}, {key: 'decline', label: 'Giữ giá', boost: {days: 4, factor: .95}}]},
  {id: 'festival', title: 'Lễ hội lớn sắp diễn ra', text: 'Thêm nhân viên mặt đất và quầy vé để đón lượng khách tăng trong 3 ngày.',
    options: [{key: 'accept', label: 'Tăng cường phục vụ', cash: -2, boost: {days: 3, factor: 1.1}}, {key: 'decline', label: 'Giữ nguyên'}]},
  {id: 'vip-tour', title: 'Đoàn du lịch cao cấp muốn đặt trọn một chuyến', text: 'Trả giá cao cho một chuyến riêng, nhưng máy bay được chọn sẽ phải bay thêm.',
    options: [{key: 'accept', label: 'Nhận đoàn', cash: 7, wearOne: 6}, {key: 'decline', label: 'Từ chối'}]},
  {id: 'airshow', title: 'Triển lãm hàng không mời hãng tham gia', text: 'Một gian trưng bày tốn tiền, nhưng tên hãng xuất hiện khắp nơi trong gần một tuần.',
    options: [{key: 'accept', label: 'Thuê gian trưng bày', cash: -4, boost: {days: 6, factor: 1.06}}, {key: 'decline', label: 'Bỏ qua'}]},
  {id: 'cabin-refresh', title: 'Xưởng nội thất chào gói làm mới khoang khách', text: 'Ghế và đèn mới làm khách thích hơn suốt một tuần.',
    options: [{key: 'accept', label: 'Làm mới khoang', cash: -6, boost: {days: 7, factor: 1.07}}, {key: 'decline', label: 'Để sau'}]},
  {id: 'school-holiday', title: 'Kỳ nghỉ của học sinh bắt đầu', text: 'Mở gói vé gia đình để đón các gia đình đi chơi trong vài ngày tới.',
    options: [{key: 'accept', label: 'Mở vé gia đình', cash: -2, boost: {days: 4, factor: 1.09}}, {key: 'decline', label: 'Giữ nguyên'}]},
  {id: 'mechanic-overtime', title: 'Thợ máy đề nghị làm thêm giờ cuối tuần', text: 'Trả tiền làm thêm để bảo dưỡng sâu toàn đội bay.',
    options: [{key: 'accept', label: 'Duyệt làm thêm', cash: -3, wearAll: -4}, {key: 'decline', label: 'Để lịch cũ'}]},
  {id: 'pet-cabin', title: 'Khách hỏi có cho mang thú cưng lên khoang không', text: 'Mở dịch vụ thú cưng tốn chút chi phí nhưng được các gia đình yêu thích.',
    options: [{key: 'accept', label: 'Mở dịch vụ thú cưng', cash: -2, boost: {days: 5, factor: 1.05}}, {key: 'decline', label: 'Giữ quy định cũ'}]},
  {id: 'film-crew', title: 'Một đoàn làm phim muốn quay cảnh trên máy bay của hãng', text: 'Họ trả tiền thuê, nhưng một máy bay phải nằm đất thêm để quay.',
    options: [{key: 'accept', label: 'Cho thuê quay phim', cash: 5, wearOne: 3}, {key: 'decline', label: 'Từ chối'}]},
  {id: 'loyalty-week', title: 'Bộ phận marketing đề xuất tuần lễ khách hàng thân thiết', text: 'Tặng dặm thưởng gấp đôi để khách quay lại bay nhiều hơn.',
    options: [{key: 'accept', label: 'Chạy tuần lễ thân thiết', cash: -3, boost: {days: 7, factor: 1.06}}, {key: 'decline', label: 'Để sau'}]},
  {id: 'sports-team', title: 'Một đội bóng muốn thuê chuyến bay cho mùa giải', text: 'Hợp đồng sinh lời, nhưng một máy bay sẽ phải bay dày lịch.',
    options: [{key: 'accept', label: 'Ký hợp đồng', cash: 6, wearOne: 5}, {key: 'decline', label: 'Từ chối'}]},
  {id: 'snack-upgrade', title: 'Nhà cung cấp mời thử suất ăn nhẹ đặc sản địa phương', text: 'Khách thích đồ ăn ngon, tiếng lành đồn xa trong vài ngày.',
    options: [{key: 'accept', label: 'Phục vụ đặc sản', cash: -2, boost: {days: 4, factor: 1.07}}, {key: 'decline', label: 'Giữ thực đơn cũ'}]},
  {id: 'hangar-cleanup', title: 'Đội kỹ thuật muốn tổng vệ sinh nhà chứa máy bay', text: 'Một ngày dọn dẹp giúp bảo dưỡng nhanh hơn và máy bay bền hơn.',
    options: [{key: 'accept', label: 'Tổng vệ sinh', cash: -2, wearAll: -2}, {key: 'decline', label: 'Để sau'}]},
  {id: 'kids-wings', title: 'Phi hành đoàn muốn tặng huy hiệu đôi cánh cho hành khách nhí', text: 'Trẻ em thích mê, cả gia đình sẽ chọn hãng bay của bạn.',
    options: [{key: 'accept', label: 'Tặng huy hiệu', cash: -1, boost: {days: 5, factor: 1.05}}, {key: 'decline', label: 'Không cần'}]},
  {id: 'cargo-rush', title: 'Một hãng thương mại điện tử cần chở gấp hàng mùa sale', text: 'Tiền về nhanh, nhưng một máy bay phải chạy hết công suất.',
    options: [{key: 'accept', label: 'Nhận đơn hàng', cash: 5, wearOne: 4}, {key: 'decline', label: 'Từ chối'}]},
  {id: 'sunrise-flight', title: 'Marketing đề xuất chuyến bay ngắm bình minh', text: 'Ảnh đẹp lan khắp mạng xã hội trong gần một tuần.',
    options: [{key: 'accept', label: 'Bay ngắm bình minh', cash: -3, boost: {days: 6, factor: 1.06}}, {key: 'decline', label: 'Để sau'}]},
];
/** Demand multiplier from the last dilemma choice, while it is still running. */
export const choiceBoost = (gameplay, day) => { const b = gameplay?.boost; return b && day >= b.from && day <= b.until ? b.factor : 1; };

/** Today's dilemma, or null when none is due or it was already answered. */
export function dilemmaFor(s) {
  if (s.day < 3 || !s.fleet.length || s.gameplay?.choices?.some(c => c.day === s.day)) return null;
  const h = hash(s.day, s.airline?.name || '');
  if (h % 3) return null;
  const d = DILEMMAS[(h >>> 4) % DILEMMAS.length], u = unit(s);
  return {...d, day: s.day, options: d.options.map(o => ({...o, amount: Math.round((o.cash || 0) * u)}))};
}

/** Applies the chosen option in place and records it. Throws when the option is not on offer today. */
export function applyDilemma(s, id, key) {
  const d = dilemmaFor(s), o = d?.id === id && d.options.find(x => x.key === key);
  if (!o) throw Error('Quyết định này không còn hiệu lực.');
  s.cash += o.amount;
  if (o.wearAll) for (const p of s.fleet) p.wear = Math.max(0, Math.min(100, p.wear + o.wearAll));
  if (o.boost) s.gameplay.boost = {from: s.day, until: s.day + o.boost.days - 1, factor: o.boost.factor};
  if (o.wearOne) { const p = [...s.fleet].sort((a, b) => a.wear - b.wear)[0]; p.wear = Math.min(100, p.wear + o.wearOne); }
  s.gameplay.choices = [{day: s.day, id, option: key}, ...(s.gameplay.choices || [])].slice(0, 40);
  return d.title + ': ' + o.label;
}

export function validateChoices(g, day) {
  if (g.boost !== undefined && (!g.boost || !Number.isInteger(g.boost.from) || !Number.isInteger(g.boost.until) || g.boost.from < 1 || g.boost.from > day || g.boost.until < g.boost.from || g.boost.until > g.boost.from + 13 || !(g.boost.factor >= .8 && g.boost.factor <= 1.2))) throw Error('Invalid gameplay progress');
  if (g.choices === undefined) return;
  if (!Array.isArray(g.choices) || g.choices.length > 40 || g.choices.some(c => !c || !Number.isInteger(c.day) || c.day < 1 || c.day > day || !DILEMMAS.some(d => d.id === c.id && d.options.some(o => o.key === c.option)))) throw Error('Invalid gameplay progress');
}
