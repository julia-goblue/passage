import { AIMS, FREE_NOTES, PLANS } from '../data.js'

export default function You({ profile, notes, member, plan, onEdit, onUpgrade, onCancelPlan, onReset }) {
  if (!profile) {
    return (
      <section className="page narrow">
        <p className="eyebrow">Your application</p>
        <h1>Nothing filed yet.</h1>
        <button className="btn solid" onClick={onEdit}>
          Start the application
        </button>
      </section>
    )
  }

  const aim = AIMS.find((item) => item.id === profile.aim)
  const currentPlan = PLANS.find((item) => item.id === plan)

  return (
    <section className="page you">
      <header className="page-head">
        <div>
          <p className="eyebrow">Your application</p>
          <h1>{profile.name}</h1>
          <p className="quiet">{profile.email}</p>
        </div>
        <button className="btn ghost" type="button" onClick={onEdit}>
          Revise
        </button>
      </header>

      <div className="dossier">
        <section>
          <h2>Education</h2>
          <p>
            {profile.degree} in {profile.study}, {profile.school}, {profile.year}
          </p>
          <p className="quiet">{profile.city}</p>
        </section>
        <section>
          <h2>Interests</h2>
          <p>{profile.interests.join(' · ')}</p>
        </section>
        <section>
          <h2>Skills</h2>
          <p>{profile.skills.join(' · ')}</p>
        </section>
        <section>
          <h2>Aim</h2>
          <p>{aim ? aim.label : profile.aim}</p>
          {profile.across && <p className="quiet">Across the table: {profile.across}</p>}
          {profile.timing && <p className="quiet">{profile.timing}</p>}
          {profile.pressure && <p className="quiet">Pressure on {profile.pressure}</p>}
        </section>
        {profile.proof && (
          <section>
            <h2>The work</h2>
            <p>{profile.proof}</p>
            {profile.experience && <p className="quiet">{profile.experience}</p>}
          </section>
        )}
      </div>

      <aside className="plan-card">
        <p className="eyebrow">{member ? 'Member' : 'Free'}</p>
        {member ? (
          <>
            <h2>
              {currentPlan ? `${currentPlan.price} ${currentPlan.unit}` : 'Membership active'}
            </h2>
            <p className="quiet">Treks are open. The shortlist was already included.</p>
            <button className="text-btn" type="button" onClick={onCancelPlan}>
              End membership on this device
            </button>
          </>
        ) : (
          <>
            <h2>
              {Object.keys(notes).length}/{FREE_NOTES} notes used.
            </h2>
            <p className="quiet">
              Open profiles only. The people in the room, and the trek itself, are the membership.
            </p>
            <button className="btn solid" type="button" onClick={onUpgrade}>
              Continue to membership
            </button>
          </>
        )}
        <button className="text-btn danger" type="button" onClick={onReset}>
          Clear this application
        </button>
      </aside>
    </section>
  )
}
