import { COHORTS, MAJOR_PADS, PEOPLE, STYLES, TREKS } from './data.js'

export const THIS_YEAR = 2026

export function cohortById(id) {
  return COHORTS.find((cohort) => cohort.id === id) || null
}

// Hop 3 pads: the cohorts that fit how you like to work, with ones that fit your major first.
export function cohortOptions(major, style) {
  const fits = STYLES.find((item) => item.id === style)?.fits || []
  const cohorts = fits.map(cohortById).filter(Boolean)
  return [
    ...cohorts.filter((cohort) => cohort.majors.includes(major)),
    ...cohorts.filter((cohort) => !cohort.majors.includes(major)),
  ]
}

export function majorLabel(id) {
  return MAJOR_PADS.find((pad) => pad.id === id)?.label || id
}

export function styleLabel(id) {
  return STYLES.find((item) => item.id === id)?.label || id
}

export function peopleIn(cohortId) {
  return PEOPLE.filter((person) => person.cohort === cohortId)
}

export function treksFor(cohortId) {
  return TREKS.filter((trek) => trek.cohort === cohortId)
}

export function yearsOut(person) {
  const years = THIS_YEAR - person.classOf
  return years === 1 ? '1 year out of school' : `${years} years out of school`
}

// How many requests this person can still take this week, counting the visitor's own note.
export function spotsLeft(person, notes) {
  const mine = notes[person.id] ? 1 : 0
  return Math.max(person.weeklyCap - person.taken - mine, 0)
}
