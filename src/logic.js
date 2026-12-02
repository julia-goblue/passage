import { PEOPLE, TREKS } from './data.js'

function list(items) {
  const shown = items.slice(0, 2)
  if (shown.length === 1) return shown[0]
  return `${shown[0]} and ${shown[1]}`
}

export function rankPeople(profile) {
  const ranked = PEOPLE.map((person) => {
    const interests = person.interests.filter((item) => profile.interests.includes(item))
    const skills = person.skills.filter((item) => profile.skills.includes(item))
    const sameCity = person.city === profile.city
    const sameStudy = person.study === profile.study
    const helps = person.aims.includes(profile.aim)
    const pressure = profile.pressure && person.skills.includes(profile.pressure)
    const score =
      interests.length * 3 +
      skills.length * 2 +
      (sameCity ? 2 : 0) +
      (sameStudy ? 2 : 0) +
      (helps ? 2 : 0) +
      (pressure ? 2 : 0)
    return { person, interests, skills, sameCity, sameStudy, helps, score }
  }).sort((a, b) => b.score - a.score || a.person.order - b.person.order)

  const relevant = ranked.filter(
    (match) => match.interests.length > 0 || match.skills.length > 0 || match.sameStudy,
  )
  return relevant.length >= 3 ? relevant : ranked.slice(0, 4)
}

export function fitLabel(score) {
  if (score >= 8) return 'Strong fit'
  if (score >= 4) return 'Good fit'
  return 'Closest fit'
}

export function whyLine(match, profile) {
  const parts = []
  if (match.interests.length) parts.push(`covers ${list(match.interests)}`)
  if (match.skills.length) parts.push(`shares ${list(match.skills)}`)

  let sentence
  if (parts.length === 2) sentence = `${capitalize(parts[0])}, and ${parts[1]}.`
  else if (parts.length === 1) sentence = `${capitalize(parts[0])}.`
  else if (match.sameStudy) sentence = `Studied ${profile.study}, like you.`
  else sentence = `Closest to what you asked for: ${profile.aim}.`

  const extras = []
  if (match.sameStudy && parts.length) extras.push(`studied ${profile.study}`)
  if (match.sameCity) extras.push(`is in ${profile.city}`)
  if (match.helps && (parts.length || match.sameStudy)) extras.push(`takes people seeking ${profile.aim}`)
  if (extras.length) sentence += ` Also ${extras.join(' and ')}.`
  return sentence
}

export function rankTreks(profile) {
  return TREKS.map((trek) => {
    const interests = profile
      ? trek.interests.filter((item) => profile.interests.includes(item))
      : []
    return { trek, interests }
  }).sort(
    (a, b) =>
      b.interests.length - a.interests.length ||
      TREK_ORDER.indexOf(a.trek.id) - TREK_ORDER.indexOf(b.trek.id),
  )
}

const TREK_ORDER = ['harbor', 'north', 'fieldwork', 'kite', 'halden', 'marrow', 'civic']

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}
