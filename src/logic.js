import { MAJORS, TRACKS } from './data.js'

export function majorById(id) {
  return MAJORS.find((major) => major.id === id) || null
}

export function trackById(id) {
  return TRACKS.find((track) => track.id === id) || null
}

export function tracksForMajor(majorId) {
  const major = majorById(majorId)
  return major ? major.focuses.map((focus) => trackById(focus.track)).filter(Boolean) : []
}

// Groups a track's pads into rows by how many jumps they are from the start pad,
// so the map can draw them as a branching path.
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
