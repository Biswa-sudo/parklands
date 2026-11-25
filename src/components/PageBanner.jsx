import { NavigationLink } from './Header'

export default function PageBanner({ title }) {
  return (
    <section className="profile-banner" aria-label={`${title} page banner`}>
      <div className="container">
        <div className="profile-banner-content">
          <h1>{title}</h1>
          <nav aria-label="Breadcrumb">
            <NavigationLink to="/">Home</NavigationLink><span>›</span><span>{title}</span>
          </nav>
        </div>
      </div>
    </section>
  )
}
