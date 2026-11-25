import PageBanner from './PageBanner'

export default function CollaborationPage() {
  return (
    <>
      <PageBanner title="Get in Collaboration" />
      <section className="inner-page-section section-pad">
        <div className="container">
          <div className="row g-5 align-items-center">
            <div className="col-lg-5"><span className="section-badge"><b>✓</b> Partnership</span><h2 className="section-heading">Grow With <span>Parklands Solar</span></h2><p className="section-copy">We collaborate with distributors, installers, EPC partners and commercial organisations to build a sustainable energy ecosystem.</p><div className="partner-benefits"><p>✓ Dealer & distributor opportunities</p><p>✓ Technical project support</p><p>✓ Long-term partnership programs</p></div></div>
            <div className="col-lg-7"><form className="emi-form"><div className="row g-3"><div className="col-md-6"><input className="form-control" placeholder="Organisation Name" required /></div><div className="col-md-6"><input className="form-control" placeholder="Contact Person" required /></div><div className="col-md-6"><input className="form-control" placeholder="Email Address" type="email" required /></div><div className="col-md-6"><input className="form-control" placeholder="Phone Number" type="tel" required /></div><div className="col-12"><select className="form-select"><option>Partnership Type</option><option>Dealer / Distributor</option><option>Project Collaboration</option><option>Corporate Partnership</option><option>Other</option></select></div><div className="col-12"><textarea className="form-control" rows="5" placeholder="Tell us about your proposal"></textarea></div><div className="col-12 text-end"><button className="green-btn" type="submit">Submit Proposal ›</button></div></div></form></div>
          </div>
        </div>
      </section>
    </>
  )
}
