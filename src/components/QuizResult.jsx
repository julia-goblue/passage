import { alsoLike, cohortById, fieldById, walkQuiz } from '../logic.js'

export default function QuizResult({ picks, cohortId, onOpen, onRetake }) {
  const cohort = cohortById(cohortId)
  const { crumbs } = walkQuiz(picks)
  const others = alsoLike(picks, cohortId)

  return (
    <section className="page result-page">
      <header className="result-head">
        <ol className="crumbs" aria-label="Your answers">
          {crumbs.map((crumb) => (
            <li key={crumb.questionId}>{crumb.answer.short || crumb.answer.label}</li>
          ))}
        </ol>
        <p className="eyebrow">Based on your answers, you might fit</p>
        <h1>{cohort.name}</h1>
        <p className="lede tight">{cohort.oneLine}</p>
        <div className="hero-actions">
          <button className="btn solid big" type="button" onClick={() => onOpen(cohort.id)}>
            See how people got here →
          </button>
          <button className="link-btn" type="button" onClick={onRetake}>
            Start over
          </button>
        </div>
      </header>

      {others.length > 0 && (
        <div className="also">
          <p className="group-label">You might also like</p>
          <div className="also-grid">
            {others.map((item) => (
              <button className="also-card" type="button" key={item.id} onClick={() => onOpen(item.id)}>
                <span className="meta">{fieldById(item.field)?.label}</span>
                <strong>{item.name}</strong>
                <span className="quiet">{item.oneLine}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
