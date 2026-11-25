import { FaFacebookF,FaInstagram,FaWhatsapp,FaMapMarkerAlt,FaPhone,FaEnvelope } from 'react-icons/fa'
import { NavigationLink } from './Header'

export default function Footer(){
 return (
  <footer>
   <div className="container footer-main">
    <div className="row g-4">
     <div className="col-lg-3">
      <div className="footer-brand"><span>Parklands</span><b>Solar</b></div>
      <p>Powering a brighter tomorrow, one solar solution at a time.</p>
      <div className="footer-social"><a href="#"><FaFacebookF/></a><a href="#"><FaInstagram/></a><a href="#"><FaWhatsapp/></a></div>
     </div>
     <div className="col-lg-3">
      <h4>Quick Links</h4>
      <div className="footer-links">
       <NavigationLink to="/">Home</NavigationLink>
       <NavigationLink to="/about-us">About Us</NavigationLink>
       <NavigationLink to="/our-products">Our Products</NavigationLink>
       <NavigationLink to="/our-solutions">Our Solutions</NavigationLink>
       <NavigationLink to="/careers">Careers</NavigationLink>
       <NavigationLink to="/contact-us">Contact Us</NavigationLink>
      </div>
     </div>
     <div className="col-lg-3"><h4>QR Code</h4><div className="qr-placeholder"><div></div></div></div>
     <div className="col-lg-3"><h4>Get In Touch</h4><ul className="contact-list"><li><FaMapMarkerAlt/><span>Company address to be updated</span></li><li><FaPhone/><span>+91 9938702102</span></li><li><FaEnvelope/><span>sales@parklandssolar.com</span></li></ul></div>
    </div>
   </div>
   <div className="footer-bottom"><div className="container d-flex justify-content-between"><span>© Copyright 2026 Parklands Solar. All Rights Reserved.</span><span>Terms &amp; Conditions</span></div></div>
  </footer>
 )
}
