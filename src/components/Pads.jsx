// Small shared pieces for the lily-pad look: the frog, a tiny path trail, and pad-style steps.

export function Frog({ size = 40 }) {
  return (
    <svg viewBox="0 0 40 34" width={size} height={(size * 34) / 40} aria-hidden="true">
      <ellipse cx="20" cy="22" rx="16" ry="11" fill="#d6ff4a" />
      <circle cx="12" cy="11" r="6" fill="#d6ff4a" />
      <circle cx="28" cy="11" r="6" fill="#d6ff4a" />
      <circle cx="12" cy="10.5" r="2.6" fill="#101208" />
      <circle cx="28" cy="10.5" r="2.6" fill="#101208" />
      <path d="M14 24 q6 4 12 0" stroke="#101208" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  )
}

// A tiny horizontal trail of pads, e.g. Econ major → Case team → Full-time offer.
export function PadTrail({ items, label = 'Path' }) {
  return (
    <ol className="pad-trail" aria-label={label}>
      {items.map((item) => (
        <li key={item}>
          <i className="dot" aria-hidden="true" />
          {item}
        </li>
      ))}
    </ol>
  )
}

// Progress shown as lily pads that fill in. `current` is the index of the step you're on.
export function PadSteps({ steps, current, small = false }) {
  return (
    <ol className={`pad-steps ${small ? 'small' : ''}`}>
      {steps.map((step, index) => (
        <li
          key={step}
          className={index < current ? 'done' : index === current ? 'now' : ''}
          aria-current={index === current ? 'step' : undefined}
        >
          <i className="dot" aria-hidden="true" />
          <span>{step}</span>
        </li>
      ))}
    </ol>
  )
}
