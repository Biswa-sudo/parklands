import PageBanner from './PageBanner'
import MapSection from './MapSection'

export default function ContactPage() {
  return (
    <>
      <PageBanner title="Contact Us" />
      <section className="inner-page-section section-pad">
        <div className="container">
          <div className="row g-4 align-items-stretch">
            <div className="col-lg-5">
              <div className="contact-page-card">
                <span className="section-badge"><b>✓</b> Get In Touch</span>
                <h2 className="section-heading">Talk To Our <span>Solar Experts</span></h2>
                <p>Discuss your energy needs and get a tailored recommendation from our team.</p>
                <ul><li><strong>Phone:</strong> +91 9938702102</li><li><strong>Email:</strong> sales@parklandssolar.com</li><li><strong>Address:</strong> Company address to be updated</li></ul>
              </div>
            </div>
            <div className="col-lg-7">
              <form className="emi-form"><div className="row g-3"><div className="col-md-6"><input className="form-control" placeholder="Your Name" required /></div><div className="col-md-6"><input className="form-control" placeholder="Phone Number" type="tel" required /></div><div className="col-12"><input className="form-control" placeholder="Email Address" type="email" required /></div><div className="col-12"><textarea className="form-control" rows="5" placeholder="How can we help?"></textarea></div><div className="col-12 text-end"><button className="green-btn" type="submit">Send Message ›</button></div></div></form>
            </div>
          </div>
        </div>
      </section>
      <MapSection />
    </>
  )
}
