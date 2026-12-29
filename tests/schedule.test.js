import test from 'node:test'
import assert from 'node:assert/strict'
import { autoFill, blocker, hoursInWeek, sampleTeam, slotKey, slotsFor, weekDates, weekStart } from '../src/lib/schedule.js'

const monday = '2026-12-28'
const all = ['day', 'eve', 'late']
const person = (over) => ({ id: 'a', name: 'A', skills: ['Cashier'], maxHours: 40, availability: Array(7).fill(all), timeOff: [], ...over })
const slot = (date, shift) => slotsFor(date).find((s) => s.shift === shift && s.skill === 'Cashier')

test('weeks start on Monday', () => {
  assert.equal(weekStart('2026-12-28'), monday)
  assert.equal(weekStart('2027-01-03'), monday)
})

test('each rule blocks with its reason', () => {
  const s = slot(monday, 'day')
  assert.equal(blocker(person(), s, {}), null)
  assert.equal(blocker(person({ skills: ['Grill'] }), s, {}), 'No cashier skill')
  assert.equal(blocker(person({ timeOff: [monday] }), s, {}), 'Time off')
  assert.equal(blocker(person({ availability: Array(7).fill([]) }), s, {}), 'Not available')
  assert.equal(blocker(person(), s, { [slot(monday, 'eve').key]: 'a' }), 'Already working that day')
  assert.equal(blocker(person(), slot('2026-12-29', 'day'), { [slot(monday, 'late').key]: 'a' }), 'Closed the night before')
  assert.equal(blocker(person(), slot(monday, 'late'), { [slot('2026-12-29', 'day').key]: 'a' }), 'Opens the next morning')
  assert.equal(blocker(person({ maxHours: 6 }), s, {}), 'Over weekly hours')
})

test('auto-fill never breaks a rule and keeps manual choices', () => {
  const team = sampleTeam()
  const manual = { [slotKey(monday, 'day', 0)]: 'e1' }
  const filled = autoFill(team, monday, manual)
  assert.equal(filled[slotKey(monday, 'day', 0)], 'e1')
  for (const s of weekDates(monday).flatMap(slotsFor)) {
    const who = team.find((p) => p.id === filled[s.key])
    if (who) assert.equal(blocker(who, s, filled), null, `${who.name} on ${s.key}`)
  }
  assert.ok(team.every((p) => hoursInWeek(filled, p.id, monday) <= p.maxHours))
  const slots = weekDates(monday).flatMap(slotsFor)
  const open = slots.filter((s) => !filled[s.key]).length
  console.log(`open positions: ${open} of ${slots.length}`)
  assert.ok(open < slots.length * 0.1)
})
