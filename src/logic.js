import { COHORTS, FIELDS, PROFESSIONALS, QUIZ } from './data.js'

export const fieldById = (id) => FIELDS.find((field) => field.id === id) || null
export const cohortById = (id) => COHORTS.find((cohort) => cohort.id === id) || null
// "a Biology major", "an Economics major"
export const aMajor = (major) => `${/^[AEIOU]/i.test(major) ? 'an' : 'a'} ${major} major`

export const prosInCohort = (id) => PROFESSIONALS.filter((pro) => pro.cohort === id)

// Follows the user's answers through the question tree.
// picks: answer ids in order. Returns where they are now.
export function walkQuiz(picks) {
  let questionId = QUIZ.start
  const crumbs = []
  let field = null
  for (const pick of picks) {
    const question = QUIZ.questions[questionId]
    const answer = question?.answers.find((item) => item.id === pick)
    if (!answer) break
    crumbs.push({ questionId, question: question.text, answer })
    if (answer.field && answer.field !== 'not_sure') field = answer.field
    if (answer.cohort) return { crumbs, field, cohort: answer.cohort, question: null }
    questionId = answer.next
  }
  return { crumbs, field, cohort: null, questionId, question: QUIZ.questions[questionId] }
}

// "You might also like": other cohorts from the last question, then the same field.
export function alsoLike(picks, cohortId, count = 2) {
  const { crumbs, field } = walkQuiz(picks)
  const last = crumbs[crumbs.length - 1]
  const siblings = last ? QUIZ.questions[last.questionId].answers.map((answer) => answer.cohort) : []
  const sameField = COHORTS.filter((cohort) => cohort.field === field).map((cohort) => cohort.id)
  const picked = []
  for (const id of [...siblings, ...sameField]) {
    if (id && id !== cohortId && !picked.includes(id) && cohortById(id)) picked.push(id)
  }
  return picked.slice(0, count).map(cohortById)
}

// Moves that leave someone's previous lane, so the drawn path zigzags.
const SHIFTS = new Set(['Switched fields', 'Back to school', 'Moved sideways', 'Changed companies'])

// One professional's career as a lily-pad track the map can draw.
export function proToTrack(pro) {
  const pads = {}
  const lanes = [0, 1, -1]
  let lane = 0
  pro.path.forEach((step, index) => {
    if (index > 0 && SHIFTS.has(step.hop)) lane = (lane + 1) % lanes.length
    pads[`s${index}`] = { ...step, lane: lanes[lane], next: index < pro.path.length - 1 ? [`s${index + 1}`] : [] }
  })
  return { id: pro.id, major: pro.cohort, start: 's0', theirPath: Object.keys(pads), pads }
}

// Groups a track's pads into rows by how many jumps they are from the start pad.
export function padRows(track) {
  const rows = []
  const seen = new Set([track.start])
  let row = [track.start]
  while (row.length) {
    rows.push(row)
    const next = []
    for (const id of row) {
      for (const child of track.pads[id]?.next || []) {
        if (!seen.has(child) && track.pads[child]) {
          seen.add(child)
          next.push(child)
        }
      }
    }
    row = next
  }
  return rows
}

export function edges(track) {
  return Object.entries(track.pads).flatMap(([from, pad]) => pad.next.map((to) => [from, to]))
}
