import { NavigationLink } from './Header'

export default function ProfileBanner() {
  return (
    <section className="profile-banner" aria-label="Profile page banner">
      <div className="container">
        <div className="profile-banner-content">
          <h1>Profile</h1>
          <nav aria-label="Breadcrumb"><NavigationLink to="/">Home</NavigationLink><span>›</span><span>About Us</span></nav>
        </div>
      </div>
    </section>
  )
}
