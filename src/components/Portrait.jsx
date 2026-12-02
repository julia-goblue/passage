import { useState } from 'react'

export function initials(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
}

export default function Portrait({ person, className = '' }) {
  const [failed, setFailed] = useState(false)
  const [from, to] = person.tone

  return (
    <div
      className={`portrait ${className}`}
      style={{ background: `linear-gradient(160deg, ${from}, ${to})` }}
    >
      {!failed && <img src={person.photo} alt="" onError={() => setFailed(true)} />}
      <span className="monogram" aria-hidden="true">
        {initials(person.name)}
      </span>
    </div>
  )
}
