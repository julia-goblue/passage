import Portrait from './Portrait.jsx'
import { PEOPLE, TREKS } from '../data.js'

const sample = PEOPLE.find((person) => person.id === 'amira')
const sampleTrek = TREKS.find((trek) => trek.id === 'harbor')

export default function Home({ profile, onApply, onShortlist }) {
  return (
    <div className="home">
      <section className="hero">
        <div>
          <p className="eyebrow">An application, not a feed</p>
          <h1>
            The people are free. <em>The room</em> is not.
          </h1>
          <p className="lede">
            An application on your interests, skills, and the work you’ve actually done.
            Five introductions, three hundred characters each. Some people you can write.
            The ones in the room you meet in person — that part is membership.
          </p>
          <div className="hero-actions">
            {profile ? (
              <button className="btn solid" onClick={onShortlist}>
                See your shortlist
              </button>
            ) : (
              <button className="btn solid" onClick={onApply}>
                Start the application
              </button>
            )}
            {!profile && <p className="quiet">About ten minutes. No résumé upload.</p>}
          </div>
        </div>

        <div className="stack" aria-hidden="true">
          <article className="sample">
            <Portrait person={sample} />
            <div>
              <p className="meta">Open · 300 characters</p>
              <h2>{sample.name}</h2>
              <p className="quiet">
                {sample.title} at {sample.company} · {sample.city}
              </p>
              <p className="why">Covers Product and shares user interviews. Also studied Economics.</p>
            </div>
          </article>
          <article className="sample trek-sample">
            <div>
              <p className="meta">Employer trek · Members</p>
              <h2>{sampleTrek.name}</h2>
              <p className="quiet">
                {sampleTrek.city} · {sampleTrek.date}
              </p>
            </div>
            <span className="lock">Members</span>
          </article>
        </div>
      </section>

      <section className="beats">
        <article>
          <span>01</span>
          <h2>The application</h2>
          <p>Interests, skills, and school. A profile of what you want, not a file of everything you’ve done.</p>
        </article>
        <article>
          <span>02</span>
          <h2>The shortlist</h2>
          <p>Five notes. Some people are open. The rest are marked in the room, and a note will not reach them.</p>
        </article>
        <article>
          <span>03</span>
          <h2>The treks</h2>
          <p>The paid step. A day with an employer or a graduate program, with the people a note can’t get you.</p>
        </article>
      </section>

      <footer className="foot">
        <p>New York · Chicago · Austin · Seattle · Boston</p>
        <p>Shortlist included. Treks with membership.</p>
      </footer>
    </div>
  )
}
