import PageBanner from './PageBanner'

const openings = [
  ['Solar Project Engineer', 'Full Time', 'Engineering'],
  ['Site Installation Technician', 'Full Time', 'Operations'],
  ['Sales & Channel Executive', 'Full Time', 'Sales'],
]

export default function CareersPage() {
  return (
    <>
      <PageBanner title="Careers" />
      <section className="inner-page-section section-pad">
        <div className="container">
          <div className="text-center mb-5">
            <span className="section-badge"><b>✓</b> Join Our Team</span>
            <h2 className="section-heading">Build a <span>Brighter Future</span></h2>
            <p className="section-copy mx-auto">Join a passionate team delivering reliable solar energy solutions across homes, businesses and industries.</p>
          </div>
          <div className="career-grid">
            {openings.map(([title, type, department]) => (
              <article className="career-card" key={title}>
                <div><span className="career-department">{department}</span><h3>{title}</h3><p>{type} · India</p></div>
                <a className="green-btn" href="mailto:sales@parklandssolar.com?subject=Application">Apply Now</a>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
