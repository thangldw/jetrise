// Achievements are derived from the career state, so they need no save fields and older careers unlock retroactively.
const st = g => g.gameplay?.stats || {};
export const ACHIEVEMENTS = [
  {id: 'first-route', icon: 'Path', name: 'Cất cánh', goal: 'Mở tuyến bay đầu tiên', test: g => g.openedRoutes.length >= 1},
  {id: 'first-day', icon: 'SunHorizon', name: 'Ngày đầu tiên', goal: 'Khai thác trọn 1 ngày', test: g => (st(g).operatingDays || 0) >= 1},
  {id: 'first-week', icon: 'CalendarCheck', name: 'Tuần trọn vẹn', goal: 'Khai thác 7 ngày', test: g => (st(g).operatingDays || 0) >= 7},
  {id: 'pax-10k', icon: 'UsersThree', name: '10.000 hành khách', goal: 'Chở 10.000 khách', test: g => (st(g).pax || 0) >= 1e4},
  {id: 'pax-1m', icon: 'Crown', name: 'Triệu hành khách', goal: 'Chở 1.000.000 khách', test: g => (st(g).pax || 0) >= 1e6},
  {id: 'day-1m', icon: 'CurrencyCircleDollar', name: 'Ngày triệu đô', goal: 'Lãi 1 triệu USD trong 1 ngày', test: g => g.tycoon.history.some(r => r.profit >= 1e6)},
  {id: 'fleet-5', icon: 'AirplaneTilt', name: 'Phi đội', goal: 'Sở hữu hoặc thuê 5 máy bay', test: g => g.fleet.length >= 5},
  {id: 'fleet-10', icon: 'AirplaneInFlight', name: 'Hãng lớn', goal: 'Đội bay 10 máy bay', test: g => g.fleet.length >= 10},
  {id: 'routes-5', icon: 'Graph', name: 'Mạng lưới', goal: 'Mở 5 tuyến', test: g => g.openedRoutes.length >= 5},
  {id: 'routes-15', icon: 'GlobeHemisphereEast', name: 'Phủ sóng khu vực', goal: 'Mở 15 tuyến', test: g => g.openedRoutes.length >= 15},
  {id: 'contract-1', icon: 'Handshake', name: 'Bắt tay', goal: 'Hoàn thành 1 hợp đồng', test: g => (st(g).contracts || 0) >= 1},
  {id: 'rescue-1', icon: 'Lifebuoy', name: 'Người hùng', goal: 'Cứu 1 chuyến sắp huỷ', test: g => (st(g).recovered || 0) >= 1},
  {id: 'hub-2', icon: 'Buildings', name: 'Hub thứ hai', goal: 'Khai thác từ 2 hub', test: g => (st(g).hubs || []).length >= 2},
  {id: 'pax-100k', icon: 'Ticket', name: 'Trăm nghìn vé', goal: 'Chở 100.000 khách', test: g => (st(g).pax || 0) >= 1e5},
  {id: 'first-month', icon: 'CalendarStar', name: 'Tròn một tháng', goal: 'Khai thác 30 ngày', test: g => (st(g).operatingDays || 0) >= 30},
  {id: 'fleet-20', icon: 'Airplane', name: 'Đội bay hùng hậu', goal: 'Đội bay 20 máy bay', test: g => g.fleet.length >= 20},
  {id: 'routes-30', icon: 'Globe', name: 'Mạng lưới rộng khắp', goal: 'Mở 30 tuyến', test: g => g.openedRoutes.length >= 30},
  {id: 'decisions-10', icon: 'Scales', name: 'Người quyết đoán', goal: 'Trả lời 10 quyết định hằng ngày', test: g => (g.gameplay?.choices || []).length >= 10},
  {id: 'pax-500k', icon: 'Ticket', name: 'Nửa triệu khách', goal: 'Chở 500.000 khách', test: g => (st(g).pax || 0) >= 5e5},
  {id: 'quarter-year', icon: 'CalendarStar', name: 'Tròn một quý', goal: 'Khai thác 90 ngày', test: g => (st(g).operatingDays || 0) >= 90},
  {id: 'fleet-40', icon: 'Airplane', name: 'Hạm đội', goal: 'Đội bay 40 máy bay', test: g => g.fleet.length >= 40},
  {id: 'routes-60', icon: 'Globe', name: 'Phủ sóng toàn cầu', goal: 'Mở 60 tuyến', test: g => g.openedRoutes.length >= 60},
];
/** Ids unlocked by this career state, in catalogue order. */
export const unlockedAchievements = game => ACHIEVEMENTS.filter(a => {try {return a.test(game);} catch {return false;}}).map(a => a.id);
