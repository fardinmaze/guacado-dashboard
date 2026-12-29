// Shift rules. Pure functions, so they can run on a server later.
import { addDays } from './time.js'

export const SKILLS = ['Shift lead', 'Grill', 'Line', 'Prep', 'Cashier']
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
// SAMPLE staffing needs: one entry per person the shift requires.
export const SHIFTS = [
  { id: 'day', label: 'Day', time: '10am to 5pm', hours: 7, needs: ['Shift lead', 'Grill', 'Line', 'Cashier'] },
  { id: 'eve', label: 'Evening', time: '5pm to 11pm', hours: 6, needs: ['Shift lead', 'Grill', 'Line', 'Cashier'] },
  { id: 'late', label: 'Late', time: '11pm to 4am', hours: 5, needs: ['Shift lead', 'Cashier'] },
]
const shiftById = Object.fromEntries(SHIFTS.map((s) => [s.id, s]))

export const weekday = (date) => (new Date(Date.parse(date)).getUTCDay() + 6) % 7
export const weekStart = (date) => addDays(date, -weekday(date))
export const weekDates = (start) => DAYS.map((_, i) => addDays(start, i))

export const slotKey = (date, shift, index) => `${date}|${shift}|${index}`
export const slotsFor = (date) =>
  SHIFTS.flatMap((s) => s.needs.map((skill, i) => ({ key: slotKey(date, s.id, i), date, shift: s.id, skill })))

/** The shifts `id` holds on a date, ignoring one slot. */
const worked = (assigned, id, date, except) =>
  slotsFor(date).filter((s) => s.key !== except && assigned[s.key] === id).map((s) => s.shift)

export function hoursInWeek(assigned, id, date, except) {
  return weekDates(weekStart(date))
    .flatMap((d) => worked(assigned, id, d, except))
    .reduce((sum, shift) => sum + shiftById[shift].hours, 0)
}

/** Why this person cannot take this slot, or null when they can. */
export function blocker(person, slot, assigned) {
  const { date, shift, skill, key } = slot
  if (!person.skills.includes(skill)) return `No ${skill.toLowerCase()} skill`
  if (person.timeOff.includes(date)) return 'Time off'
  if (!person.availability[weekday(date)].includes(shift)) return 'Not available'
  if (worked(assigned, person.id, date, key).length) return 'Already working that day'
  // A late shift ends at 4am, too close to a 10am start.
  if (shift === 'day' && worked(assigned, person.id, addDays(date, -1)).includes('late')) return 'Closed the night before'
  if (shift === 'late' && worked(assigned, person.id, addDays(date, 1)).includes('day')) return 'Opens the next morning'
  if (hoursInWeek(assigned, person.id, date, key) + shiftById[shift].hours > person.maxHours) return 'Over weekly hours'
  return null
}

export const canWork = (people, slot, assigned) => people.filter((p) => !blocker(p, slot, assigned))

/**
 * Fill the empty slots of a week, keeping what is already assigned. Takes the hardest slot
 * first, and gives it to whoever has the most hours spare, then the fewest skills.
 */
export function autoFill(people, start, current) {
  const assigned = { ...current }
  let open = weekDates(start).flatMap(slotsFor).filter((s) => !people.some((p) => p.id === assigned[s.key]))
  for (const s of open) delete assigned[s.key]
  while (open.length) {
    const options = open.map((slot) => ({ slot, fit: canWork(people, slot, assigned) }))
    const next = options.filter((o) => o.fit.length).sort((a, b) => a.fit.length - b.fit.length)[0]
    if (!next) break
    const load = (p) => hoursInWeek(assigned, p.id, next.slot.date) / p.maxHours
    next.fit.sort((a, b) => load(a) - load(b) || a.skills.length - b.skills.length)
    assigned[next.slot.key] = next.fit[0].id
    open = open.filter((s) => s !== next.slot)
  }
  return assigned
}

// name, skills, weekly hour limit, days off (0 = Monday), shifts they can work
const TEAM = [
  ['Maria Lopez', ['Shift lead', 'Cashier', 'Line'], 40, [1], ['day', 'eve']],
  ['James Carter', ['Shift lead', 'Grill'], 40, [3], ['eve', 'late']],
  ['Aisha Khan', ['Shift lead', 'Line', 'Prep'], 32, [5, 6], ['day', 'eve']],
  ['Devon Brooks', ['Grill', 'Prep'], 40, [0], ['day', 'eve']],
  ['Luis Ramirez', ['Grill', 'Line'], 36, [2], ['eve', 'late']],
  ['Priya Shah', ['Cashier', 'Line'], 24, [1, 2], ['day', 'eve']],
  ['Marcus Lee', ['Line', 'Prep'], 32, [4], ['day', 'eve']],
  ['Sofia Nguyen', ['Cashier'], 30, [0, 1], ['eve', 'late']],
  ['Omar Haddad', ['Grill', 'Cashier'], 32, [6], ['day', 'late']],
  ['Elena Petrova', ['Prep', 'Line'], 20, [5, 6], ['day']],
  ['Tyler Brown', ['Cashier', 'Line'], 24, [2, 3], ['eve', 'late']],
  ['Nina Rossi', ['Shift lead', 'Cashier'], 30, [0, 2], ['day', 'late']],
  ['Grace Kim', ['Shift lead', 'Grill'], 36, [4], ['day', 'eve', 'late']],
  ['Ben Ortiz', ['Grill', 'Line'], 32, [1], ['day', 'eve', 'late']],
  ['Hana Sato', ['Cashier', 'Prep'], 30, [3], ['day', 'eve', 'late']],
  ['Victor Silva', ['Shift lead', 'Line'], 32, [2], ['day', 'eve', 'late']],
]

export const sampleTeam = () =>
  TEAM.map(([name, skills, maxHours, off, shifts], i) => ({
    id: `e${i + 1}`,
    name,
    skills: [...skills],
    maxHours,
    availability: DAYS.map((_, d) => (off.includes(d) ? [] : [...shifts])),
    timeOff: [],
  }))
