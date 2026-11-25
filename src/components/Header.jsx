import { FaEnvelope, FaPhone, FaFacebookF, FaInstagram, FaWhatsapp, FaBars } from 'react-icons/fa'

export function navigateTo(path) {
  if (window.location.pathname !== path) {
    window.history.pushState({}, '', path)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }
}

export function NavigationLink({ to, className = '', children, onClick, ...props }) {
  const handleClick = (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    navigateTo(to)
    onClick?.()
  }

  return <a href={to} className={className} onClick={handleClick} {...props}>{children}</a>
}

export function TopBar() {
  return (
    <div className="topbar">
      <div className="container d-flex align-items-center justify-content-between">
        <div className="topbar-left">
          <span><FaEnvelope /> <a href="mailto:sales@parklandssolar.com">sales@parklandssolar.com</a></span>
          <span><FaPhone /> <a href="tel:++919938702102">+91 9938702102</a></span>
        </div>
        <div className="topbar-social"><span>Follow us:</span><a href="#"><FaFacebookF /></a><a href="#"><FaInstagram /></a><a href="#"><FaWhatsapp /></a></div>
      </div>
    </div>
  )
}

export function Navbar() {
  const closeMobileMenu = () => {
    const menu = document.getElementById('mainMenu')
    if (menu?.classList.contains('show')) {
      menu.classList.remove('show')
      document.querySelector('.navbar-toggler')?.setAttribute('aria-expanded', 'false')
    }
  }

  const currentPath = window.location.pathname

  return (
    <nav className="navbar navbar-expand-lg main-nav sticky-top">
      <div className="container">
        <NavigationLink to="/" className="navbar-brand" onClick={closeMobileMenu}><span className="brand-mark">Parklands</span><b>Solar</b></NavigationLink>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainMenu" aria-controls="mainMenu" aria-expanded="false" aria-label="Toggle navigation"><FaBars /></button>
        <div className="collapse navbar-collapse" id="mainMenu">
          <ul className="navbar-nav ms-auto align-items-lg-center">
            <li className="nav-item"><NavigationLink to="/" className={`nav-link${currentPath === '/' ? ' active' : ''}`} onClick={closeMobileMenu} aria-current={currentPath === '/' ? 'page' : undefined}>Home</NavigationLink></li>
            <li className="nav-item"><NavigationLink to="/about-us" className={`nav-link${currentPath === '/about-us' ? ' active' : ''}`} onClick={closeMobileMenu} aria-current={currentPath === '/about-us' ? 'page' : undefined}>About Us</NavigationLink></li>
            <li className="nav-item"><NavigationLink to="/our-products" className={`nav-link${currentPath === '/our-products' ? ' active' : ''}`} onClick={closeMobileMenu} aria-current={currentPath === '/our-products' ? 'page' : undefined}>Our Products</NavigationLink></li>
            <li className="nav-item"><NavigationLink to="/our-solutions" className={`nav-link${currentPath === '/our-solutions' ? ' active' : ''}`} onClick={closeMobileMenu} aria-current={currentPath === '/our-solutions' ? 'page' : undefined}>Our Solutions</NavigationLink></li>
            <li className="nav-item"><NavigationLink to="/careers" className={`nav-link${currentPath === '/careers' ? ' active' : ''}`} onClick={closeMobileMenu} aria-current={currentPath === '/careers' ? 'page' : undefined}>Careers</NavigationLink></li>
            <li className="nav-item"><NavigationLink to="/contact-us" className={`nav-link${currentPath === '/contact-us' ? ' active' : ''}`} onClick={closeMobileMenu} aria-current={currentPath === '/contact-us' ? 'page' : undefined}>Contact Us</NavigationLink></li>
            <li className="nav-item"><NavigationLink to="/get-in-collaboration" className={`btn collaboration-btn ms-lg-2${currentPath === '/get-in-collaboration' ? ' active' : ''}`} onClick={closeMobileMenu} aria-current={currentPath === '/get-in-collaboration' ? 'page' : undefined}>Get in Collaboration</NavigationLink></li>
          </ul>
        </div>
      </div>
    </nav>
  )
}
