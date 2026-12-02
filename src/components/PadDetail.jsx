// The panel that opens when you click a lily pad: what the step was, when,
// skills gained, how they got there, and one piece of advice.
export default function PadDetail({ track, id, isCurrent, theirs, onJump, onBack, onClose }) {
  const pad = id ? track.pads[id] : null

  if (!pad) {
    return (
      <aside className="pad-detail empty">
        <p className="quiet">Tap a lily pad to see the step: what the job was, how they got it, and their advice.</p>
      </aside>
    )
  }

  const options = isCurrent ? pad.next.map((next) => [next, track.pads[next]]) : []

  return (
    <aside className="pad-detail" aria-live="polite">
      <button className="close" type="button" aria-label="Close" onClick={onClose}>
        ×
      </button>
      <p className="eyebrow">
        {pad.when}
        {pad.hop ? ` · ${pad.hop}` : theirs ? ' · Their path' : ' · Another route'}
      </p>
      <h2>{pad.role}</h2>
      <p className="quiet">{pad.companyType}</p>

      <p className="group-label">Skills gained</p>
      <div className="chips tight">
        {pad.skills.map((skill) => (
          <span className="pill" key={skill}>
            {skill}
          </span>
        ))}
      </div>

      <p className="group-label">How they got there</p>
      <p>{pad.how}</p>

      <blockquote className="advice">“{pad.advice}”</blockquote>

      {isCurrent && options.length > 0 && (
        <>
          <p className="group-label">{options.length > 1 ? `${options.length} ways to hop from here` : 'Next hop'}</p>
          <div className="jumps">
            {options.map(([next, nextPad]) => (
              <button className="jump" type="button" key={next} onClick={() => onJump(next)}>
                <strong>{nextPad.role}</strong>
                <span>{nextPad.when}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {isCurrent && options.length === 0 && (
        <p className="end-note">
          {theirs ? 'This is where they are today.' : 'End of this route.'}{' '}
          {onBack && (
            <button className="link-btn" type="button" onClick={onBack}>
              Hop back one pad
            </button>
          )}
        </p>
      )}
    </aside>
  )
}
