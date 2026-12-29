<script setup>
import { computed, nextTick, ref } from 'vue'
import Card from '../components/Card.vue'
import { removePerson, savePerson, schedule, team, today } from '../store'
import { DAYS, hoursInWeek, SHIFTS, SKILLS } from '../lib/schedule'
import { dayShort } from '../lib/format'

const skill = ref('')
const people = computed(() => team.value.filter((p) => !skill.value || p.skills.includes(skill.value)))

const dialog = ref(null)
const form = ref(null)
const off = ref('')
const error = ref('')
const removing = ref(false)
async function edit(person) {
  // A copy, so nothing changes until Save.
  form.value = person
    ? JSON.parse(JSON.stringify(person))
    : { name: '', skills: [], maxHours: 32, availability: DAYS.map(() => []), timeOff: [] }
  off.value = error.value = ''
  removing.value = false
  await nextTick()
  dialog.value.showModal()
}
function addOff() {
  if (off.value && !form.value.timeOff.includes(off.value)) form.value.timeOff = [...form.value.timeOff, off.value].sort()
  off.value = ''
}
function save() {
  form.value.name = form.value.name.trim()
  if (!form.value.name || !form.value.skills.length) return (error.value = 'Add a name and at least one skill.')
  savePerson(form.value)
  dialog.value.close()
}
function remove() {
  if (!removing.value) return (removing.value = true)
  removePerson(form.value.id)
  dialog.value.close()
}
</script>

<template>
  <div class="row between">
    <h1>Team</h1>
    <button class="btn" @click="edit()">Add employee</button>
  </div>
  <label class="row">Skill
    <select v-model="skill" class="pill">
      <option value="">All skills</option>
      <option v-for="s in SKILLS" :key="s">{{ s }}</option>
    </select>
  </label>

  <Card :empty="!people.length" empty-text="No one has this skill yet.">
    <div v-for="p in people" :key="p.id" class="line person">
      <div>
        <strong>{{ p.name }}</strong>
        <p class="row tight"><span v-for="s in p.skills" :key="s" class="chip t-ready">{{ s }}</span></p>
      </div>
      <p class="week" aria-label="Available days">
        <span v-for="(d, i) in DAYS" :key="d" :class="{ on: p.availability[i].length }" :title="`${d}: ${p.availability[i].length ? 'available' : 'not available'}`">{{ d.slice(0, 2) }}</span>
      </p>
      <p class="num muted">{{ hoursInWeek(schedule, p.id, today) }} of {{ p.maxHours }} h this week</p>
      <button class="btn sec" :aria-label="`Edit ${p.name}`" @click="edit(p)">Edit</button>
    </div>
  </Card>

  <dialog ref="dialog">
    <form v-if="form" class="form" @submit.prevent="save">
      <h2>{{ form.id ? 'Edit employee' : 'Add employee' }}</h2>
      <label>Name<input v-model="form.name" type="text" maxlength="60" /></label>
      <label>Weekly hour limit<input v-model.number="form.maxHours" type="number" min="1" max="60" required /></label>
      <fieldset>
        <legend>Skills</legend>
        <label v-for="s in SKILLS" :key="s" class="check"><input v-model="form.skills" type="checkbox" :value="s" />{{ s }}</label>
      </fieldset>
      <fieldset>
        <legend>Available shifts</legend>
        <table class="avail">
          <thead><tr><th>Day</th><th v-for="s in SHIFTS" :key="s.id">{{ s.label }}</th></tr></thead>
          <tbody>
            <tr v-for="(d, i) in DAYS" :key="d">
              <td>{{ d }}</td>
              <td v-for="s in SHIFTS" :key="s.id"><input v-model="form.availability[i]" type="checkbox" :value="s.id" :aria-label="`${d} ${s.label}`" /></td>
            </tr>
          </tbody>
        </table>
      </fieldset>
      <fieldset>
        <legend>Time off</legend>
        <div class="row"><input v-model="off" type="date" :min="today" aria-label="Day off" /><button type="button" class="btn sec" @click="addOff">Add day</button></div>
        <p class="row tight">
          <button v-for="d in form.timeOff" :key="d" type="button" class="chip t-done" :aria-label="`Remove ${dayShort(d)}`" @click="form.timeOff = form.timeOff.filter((x) => x !== d)">{{ dayShort(d) }} ✕</button>
        </p>
      </fieldset>
      <p v-if="error" role="alert" style="color: var(--salsa)">{{ error }}</p>
      <div class="row between">
        <button v-if="form.id" type="button" class="btn danger" @click="remove">{{ removing ? 'Confirm remove' : 'Remove' }}</button>
        <span v-else />
        <div class="row">
          <button type="button" class="btn sec" @click="dialog.close()">Close</button>
          <button type="submit" class="btn">Save</button>
        </div>
      </div>
    </form>
  </dialog>
</template>
