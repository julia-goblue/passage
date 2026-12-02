// Site data. All three files in src/data/ are SAMPLE DATA for the class prototype:
// swap in real quiz questions, cohorts and mid-level professionals there.
import quiz from './data/quiz.sample.json'
import cohorts from './data/cohorts.sample.json'
import professionals from './data/professionals.sample.json'

export const QUIZ = quiz
export const FIELDS = quiz.fields
export const COHORTS = cohorts.cohorts
export const PROFESSIONALS = professionals.professionals

export const COHORT_PITCH =
  'A small group exploring this niche together, with mid-level professionals as mentors.'
