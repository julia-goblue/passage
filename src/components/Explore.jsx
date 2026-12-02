import { useState } from 'react'
import Pond from './Pond.jsx'
import QuizResult from './QuizResult.jsx'
import CohortPage from './CohortPage.jsx'
import { cohortById } from '../logic.js'

// Quiz → result → cohort page.
export default function Explore({ saved, onSave, onJoin }) {
  const result = cohortById(saved?.result)
  const [view, setView] = useState(result ? 'result' : 'quiz')
  const [cohortId, setCohortId] = useState(null)

  if (view === 'quiz' || !result) {
    return (
      <Pond
        onDone={(picks, cohort) => {
          onSave({ picks, result: cohort })
          setView('result')
        }}
      />
    )
  }

  if (view === 'cohort' && cohortById(cohortId)) {
    return (
      <CohortPage
        key={cohortId}
        cohort={cohortById(cohortId)}
        backLabel="← Back to your results"
        onBack={() => setView('result')}
        onJoin={onJoin}
      />
    )
  }

  return (
    <QuizResult
      picks={saved.picks}
      cohortId={result.id}
      onOpen={(id) => {
        setCohortId(id)
        setView('cohort')
      }}
      onRetake={() => setView('quiz')}
    />
  )
}
