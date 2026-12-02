export default function Home({ answers, onExplore, onProgram }) {
  return (
    <section className="home">
      <h1>
        Advice from people <em>a few years ahead.</em>
      </h1>
      <p className="lede">See what jobs really involve, then meet the people doing them.</p>
      <div className="hero-actions">
        <button className="btn solid big" type="button" onClick={onExplore}>
          {answers ? 'See your path' : 'Find your path'} <span className="free">Free</span>
        </button>
        <button className="btn ghost big" type="button" onClick={onProgram}>
          Join a cohort
        </button>
      </div>
      <p className="fine">From 50 interviews: almost every grad said they felt “behind.”</p>
    </section>
  )
}
