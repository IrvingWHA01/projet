export const rooms = [2006, 2016, 2026, 2036, 2046].map(year => ({ id: String(year), year, path: `/museum/${year}`, available: false }))
export const totalRooms = rooms.length
