import { useMemo, useState } from 'react'
import { FaBolt, FaBatteryFull, FaPlug, FaSolarPanel, FaLightbulb, FaTools, FaWater, FaFan } from 'react-icons/fa'
import PageBanner from './PageBanner'

const productCategories = [
  'All',
  'Solar Equipment & Panels',
  'Balance of System',
  'Solar Appliances',
  'Solar Inverters',
  'Solar Lights',
  'Solar Panels',
]

const products = [
  { id: 1, name: 'ACDB', category: 'Balance of System', icon: FaBolt },
  { id: 2, name: 'ACDB DCDB Combo', category: 'Balance of System', icon: FaBolt },
  { id: 3, name: 'Battery Energy Storage System', category: 'Solar Equipment & Panels', icon: FaBatteryFull },
  { id: 4, name: 'DCDB', category: 'Balance of System', icon: FaBolt },
  { id: 5, name: 'Hybrid Solar Inverter', category: 'Solar Inverters', icon: FaSolarPanel },
  { id: 6, name: 'Hybrid Solar System', category: 'Solar Equipment & Panels', icon: FaSolarPanel },
  { id: 7, name: 'Interconnected Wire', category: 'Balance of System', icon: FaPlug },
  { id: 8, name: 'Lightning Arrester', category: 'Balance of System', icon: FaBolt },
  { id: 9, name: 'Off Grid Solar Inverter', category: 'Solar Inverters', icon: FaSolarPanel },
  { id: 10, name: 'Off Grid Solar Station', category: 'Solar Equipment & Panels', icon: FaBatteryFull },
  { id: 11, name: 'Off Grid Solar System', category: 'Solar Equipment & Panels', icon: FaSolarPanel },
  { id: 12, name: 'On Grid Solar Inverter', category: 'Solar Inverters', icon: FaSolarPanel },
  { id: 13, name: 'Solar Charge Controller', category: 'Balance of System', icon: FaBolt },
  { id: 14, name: 'Solar Connector', category: 'Balance of System', icon: FaPlug },
  { id: 15, name: 'Solar DC Cable', category: 'Balance of System', icon: FaPlug },
  { id: 16, name: 'Solar Earthing Electrode', category: 'Balance of System', icon: FaBolt },
  { id: 17, name: 'Solar Encapsulation', category: 'Solar Equipment & Panels', icon: FaSolarPanel },
  { id: 18, name: 'Solar Garden Light', category: 'Solar Lights', icon: FaLightbulb },
  { id: 19, name: 'Solar Case', category: 'Solar Equipment & Panels', icon: FaTools },
  { id: 20, name: 'Solar Inverter', category: 'Solar Inverters', icon: FaSolarPanel },
  { id: 21, name: 'Solar Panel', category: 'Solar Panels', icon: FaSolarPanel },
  { id: 22, name: 'Solar Panel Lighting System', category: 'Solar Lights', icon: FaLightbulb },
  { id: 23, name: 'Solar Lantern', category: 'Solar Lights', icon: FaLightbulb },
  { id: 24, name: 'Solar Mobile Charger', category: 'Solar Appliances', icon: FaBolt },
  { id: 25, name: 'Solar Mounting Structure', category: 'Solar Equipment & Panels', icon: FaTools },
  { id: 26, name: 'Solar Net Meter', category: 'Balance of System', icon: FaBolt },
  { id: 27, name: 'Solar Panel', category: 'Solar Panels', icon: FaSolarPanel },
  { id: 28, name: 'Solar Pumps', category: 'Solar Appliances', icon: FaWater },
  { id: 29, name: 'Solar Refrigerator', category: 'Solar Appliances', icon: FaFan },
  { id: 30, name: 'Solar Street Light', category: 'Solar Lights', icon: FaLightbulb },
  { id: 31, name: 'Solar Torch', category: 'Solar Lights', icon: FaLightbulb },
  { id: 32, name: 'Solar Traffic Blinker', category: 'Solar Lights', icon: FaLightbulb },
  { id: 33, name: 'Solar Vacuum Tube', category: 'Solar Appliances', icon: FaSolarPanel },
  { id: 34, name: 'Solar Water Heater', category: 'Solar Appliances', icon: FaWater },
]

export default function ProductsPage() {
  const [activeCategory, setActiveCategory] = useState('All')

  const visibleProducts = useMemo(() => (
    activeCategory === 'All'
      ? products
      : products.filter((product) => product.category === activeCategory)
  ), [activeCategory])

  return (
    <>
      <PageBanner title="Our Products" />
      <section className="products-page-section">
        <div className="container">
          <div className="products-layout">
            <aside className="product-categories" aria-label="Product categories">
              <h2>Categories</h2>
              <div className="category-list">
                {productCategories.map((category) => (
                  <button
                    type="button"
                    key={category}
                    className={activeCategory === category ? 'active' : ''}
                    onClick={() => setActiveCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </aside>

            <div className="products-grid" aria-live="polite">
              {visibleProducts.map((product) => {
                const Icon = product.icon
                return (
                  <article className="product-card" key={product.id}>
                    <div className="product-image" aria-hidden="true">
                      <div className="product-icon-wrap"><Icon /></div>
                      <span className="product-sun-ray ray-one" />
                      <span className="product-sun-ray ray-two" />
                    </div>
                    <h3>{product.name}</h3>
                  </article>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="product-inquiry">
        <div className="container">
          <div className="product-inquiry-inner">
            <p>Looking for something specific? Tell us your requirements and we will call you back shortly.</p>
            <a href="/contact-us" className="submit-enquiry">Submit Enquiry</a>
          </div>
        </div>
      </section>
    </>
  )
}
