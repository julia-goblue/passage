export default function Home({ answers, onExplore, onJoin }) {
  return (
    <section className="home">
      <h1>
        See the real paths of people <em>a few years ahead.</em>
      </h1>
      <p className="lede">
        Follow career tracks step by step, from college to five to seven years in, and map out your own.
      </p>
      <div className="hero-actions">
        <button className="btn solid big" type="button" onClick={onExplore}>
          {answers ? 'Back to your track' : 'Find your path'} <span className="free">Free</span>
        </button>
        <button className="btn ghost big" type="button" onClick={onJoin}>
          Join the cohort
        </button>
      </div>
      <p className="fine">Clarity and a head start. Not a job guarantee.</p>
    </section>
  )
}
