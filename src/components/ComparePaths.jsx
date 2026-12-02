import { useState } from 'react'
import { track } from '../tracking.js'
import { aMajor } from '../logic.js'

const SHIFTS = new Set(['Switched fields', 'Back to school', 'Moved sideways', 'Changed companies'])

// 2–3 professionals' lily-pad paths side by side. Tap a pad to see that step.
export default function ComparePaths({ pros, cohort }) {
  const [open, setOpen] = useState({})

  function toggle(pro, index) {
    const key = `${pro.id}:${index}`
    if (!open[key]) {
      track('lily_pad_clicked', { cohort: cohort.id, professional: pro.id, pad: `s${index}`, role: pro.path[index].role, view: 'compare' })
    }
    setOpen((current) => ({ ...current, [key]: !current[key] }))
  }

  return (
    <div className="compare" style={{ '--cols': pros.length }}>
      {pros.map((pro) => (
        <div className="compare-col" key={pro.id}>
          <header>
            <span className="avatar" aria-hidden="true">
              {pro.firstName[0]}
            </span>
            <div>
              <strong>{pro.firstName}</strong>
              <span className="quiet">Started as {aMajor(pro.startMajor)}</span>
            </div>
          </header>
          <ol className="mini-path">
            {pro.path.map((step, index) => {
              const key = `${pro.id}:${index}`
              return (
                <li key={key}>
                  <button
                    type="button"
                    className={`mini-pad ${index === pro.path.length - 1 ? 'now' : ''}`}
                    aria-expanded={Boolean(open[key])}
                    onClick={() => toggle(pro, index)}
                  >
                    <strong>{step.role}</strong>
                    <span>
                      {step.companyType} · {step.when}
                    </span>
                    {SHIFTS.has(step.hop) && <em className="hop-tag">{step.hop}</em>}
                  </button>
                  {open[key] && (
                    <div className="mini-detail">
                      <p>
                        <b>Skills:</b> {step.skills.join(', ')}
                      </p>
                      <p>
                        <b>How:</b> {step.how}
                      </p>
                      <p className="advice">“{step.advice}”</p>
                    </div>
                  )}
                </li>
              )
            })}
          </ol>
        </div>
      ))}
    </div>
  )
}
