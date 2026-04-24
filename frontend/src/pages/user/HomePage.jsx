import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, MapPin, Shield, Clock, Star, ArrowRight, Car, Zap, Users, ChevronRight, Sparkles, Phone, CheckCircle, Banknote, Wifi } from 'lucide-react'
import { useCity } from '../../context/CityContext'
import { useAuth } from '../../context/AuthContext'
import api from '../../utils/api'
import CarCard from '../../components/user/CarCard'

const fade  = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.55 } } }
const stagger = { show: { transition: { staggerChildren: 0.1 } } }

const HERO_IMGS = [
  'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=1400&q=85',
  'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=1400&q=85',
  'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=1400&q=85',
]

const CATS = [
  { label: 'SUVs',       icon: '🚙', fuelType: '',         search: 'SUV',    img: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=400&q=75' },
  { label: 'Electric',   icon: '⚡', fuelType: 'Electric', search: '',       img: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=400&q=75' },
  { label: 'Luxury',     icon: '👑', fuelType: '',         search: 'BMW',    img: 'https://images.unsplash.com/photo-1556189250-72ba954cfc2b?w=400&q=75' },
  { label: 'Sedans',     icon: '🚗', fuelType: '',         search: 'City',   img: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=400&q=75' },
  { label: 'MPVs',       icon: '🚌', fuelType: '',         search: 'Innova', img: 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=400&q=75' },
  { label: 'Hatchbacks', icon: '🚘', fuelType: '',         search: 'WagonR', img: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=400&q=75' },
]

const FEATURES = [
  { icon: Shield,    title: 'Fully Insured',    desc: 'Every trip covered. Zero stress.', color: 'from-blue-600 to-indigo-600',   bg: 'bg-blue-500/10'   },
  { icon: Banknote,  title: 'Cash & Online',    desc: 'Pay by cash or Razorpay.',         color: 'from-emerald-600 to-teal-600',  bg: 'bg-emerald-500/10'},
  { icon: Wifi,      title: 'GPS Tracking',     desc: 'Real-time tracking on all cars.',  color: 'from-violet-600 to-purple-600', bg: 'bg-violet-500/10' },
  { icon: Clock,     title: '24/7 Support',     desc: 'Always here when you need us.',    color: 'from-amber-600 to-orange-600',  bg: 'bg-amber-500/10'  },
]

const HOW = [
  { n: '01', title: 'Search Your Car', desc: 'Filter by city, type, fuel and budget.' },
  { n: '02', title: 'Book Instantly',  desc: 'Choose dates, add driver if needed.'    },
  { n: '03', title: 'Pay Your Way',    desc: 'Cash at pickup or pay online securely.' },
  { n: '04', title: 'Drive & Enjoy',   desc: 'Pick up your car and hit the road!'     },
]

export default function HomePage() {
  const { cities, selectedCity, setSelectedCity } = useCity()
  const { user } = useAuth()
  const [search, setSearch] = useState('')
  const [featuredCars, setFeaturedCars] = useState([])
  const [heroIdx, setHeroIdx] = useState(0)
  const [carsLoading, setCarsLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/cars?sort=rating').then(r => setFeaturedCars((r.data.data || []).slice(0, 6))).catch(() => {}).finally(() => setCarsLoading(false))
  }, [])

  useEffect(() => {
    const t = setInterval(() => setHeroIdx(i => (i + 1) % HERO_IMGS.length), 5000)
    return () => clearInterval(t)
  }, [])

  const goSearch = (e) => {
    e.preventDefault()
    const p = new URLSearchParams()
    if (search) p.set('search', search)
    if (selectedCity) p.set('cityId', selectedCity.id)
    navigate(`/cars?${p}`)
  }

  const goCategory = (cat) => {
    const p = new URLSearchParams()
    if (cat.fuelType) p.set('fuelType', cat.fuelType)
    if (cat.search)   p.set('search', cat.search)
    navigate(`/cars?${p}`)
  }

  return (
    <div className="bg-dark-900 overflow-x-hidden">

      {/* ── HERO ── */}
      <section className="relative min-h-[88vh] flex items-center overflow-hidden">
        {HERO_IMGS.map((src, i) => (
          <div key={i} className="absolute inset-0 bg-cover bg-center transition-opacity duration-[2000ms]"
            style={{ backgroundImage: `url(${src})`, opacity: i === heroIdx ? 0.15 : 0 }} />
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-dark-950/90 via-dark-900/85 to-dark-900" />
        {/* Orbs */}
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-indigo-600/12 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 left-1/5 w-80 h-80 bg-violet-600/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative z-10 w-full px-6 pt-10 pb-20">
          <motion.div variants={stagger} initial="hidden" animate="show" className="max-w-3xl">
            <motion.div variants={fade}
              className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-4 py-1.5 text-indigo-300 text-xs font-semibold mb-6 backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5" />India's #1 Premium Car Rental
            </motion.div>

            <motion.h1 variants={fade} className="text-5xl sm:text-6xl md:text-7xl font-bold font-display text-white leading-[1.06] mb-5">
              Your Perfect<br /><span className="text-gradient">Ride Awaits</span>
            </motion.h1>

            <motion.p variants={fade} className="text-slate-400 text-base sm:text-lg mb-8 max-w-xl leading-relaxed">
              500+ cars · 50+ cities · Cash & Online payments · Fully insured with GPS tracking.
            </motion.p>

            {/* Search bar */}
            <motion.form variants={fade} onSubmit={goSearch}
              className="flex flex-col sm:flex-row gap-2.5 p-2.5 bg-white/[0.06] backdrop-blur-xl border border-white/[0.12] rounded-2xl max-w-2xl">
              <div className="flex items-center gap-2.5 flex-1 bg-white/[0.07] rounded-xl px-4 py-2.5">
                <Search className="w-4 h-4 text-slate-500 shrink-0" />
                <input type="text" placeholder="Search car name or brand…" value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="flex-1 bg-transparent outline-none text-white placeholder-slate-500 text-sm" />
              </div>
              <div className="flex items-center gap-2 bg-white/[0.07] rounded-xl px-4 py-2.5 min-w-[145px]">
                <MapPin className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <select value={selectedCity?.id || ''} onChange={e => setSelectedCity(cities.find(c => c.id == e.target.value) || null)}
                  className="flex-1 bg-transparent outline-none text-slate-300 text-sm appearance-none cursor-pointer">
                  <option value="" className="bg-dark-800">All Cities</option>
                  {cities.map(c => <option key={c.id} value={c.id} className="bg-dark-800">{c.name}</option>)}
                </select>
              </div>
              <button type="submit" className="btn-primary px-6 gap-1.5 text-sm shrink-0">
                <Search className="w-4 h-4" />Search
              </button>
            </motion.form>

            {/* City pills */}
            <motion.div variants={fade} className="flex flex-wrap gap-2 mt-4">
              {cities.slice(0, 5).map(c => (
                <button key={c.id} onClick={() => { setSelectedCity(c); navigate(`/cars?cityId=${c.id}`) }}
                  className="px-3 py-1 rounded-full bg-white/[0.05] border border-white/[0.08] text-slate-400 text-xs font-medium hover:bg-indigo-500/15 hover:text-indigo-300 hover:border-indigo-500/30 transition-all">
                  📍 {c.name}
                </button>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── TRUST STRIP ── */}
      <div className="border-y border-white/[0.06] bg-dark-800/50 backdrop-blur-sm py-4 px-6 overflow-x-auto">
        <div className="flex items-center gap-8 min-w-max mx-auto justify-center">
          {[
            { icon: '🚗', text: '500+ Premium Cars' },
            { icon: '🏙️', text: '50+ Cities' },
            { icon: '🛡️', text: 'Fully Insured' },
            { icon: '📡', text: 'GPS on Every Car' },
            { icon: '💵', text: 'Cash & Online Pay' },
            { icon: '⭐', text: '4.9 Avg Rating' },
          ].map(({ icon, text }) => (
            <div key={text} className="flex items-center gap-2 text-sm text-slate-400 font-medium whitespace-nowrap">
              <span>{icon}</span><span>{text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── CATEGORIES ── */}
      <section className="py-16 px-6">
        <div className="text-center mb-10">
          <p className="section-title mb-2">Explore by Type</p>
          <h2 className="text-3xl font-bold font-display text-white">Find Your Perfect Ride</h2>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {CATS.map((cat, i) => (
            <motion.button key={cat.label} onClick={() => goCategory(cat)}
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }} viewport={{ once: true }}
              whileHover={{ y: -4 }}
              className="group card-hover p-0 overflow-hidden text-center rounded-2xl">
              <div className="relative h-24 overflow-hidden">
                <img src={cat.img} alt={cat.label} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 opacity-55 group-hover:opacity-75" />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-900/90 to-transparent" />
                <p className="absolute bottom-2 left-0 right-0 text-center text-base">{cat.icon}</p>
              </div>
              <p className="py-2 text-xs font-bold text-white">{cat.label}</p>
            </motion.button>
          ))}
        </div>
      </section>

      {/* ── FEATURED CARS ── */}
      <section className="py-16 px-6 bg-dark-800/30">
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="section-title mb-1">Top Picks</p>
            <h2 className="text-3xl font-bold font-display text-white">Featured Cars</h2>
          </div>
          <Link to="/cars" className="flex items-center gap-1.5 text-indigo-400 hover:text-indigo-300 text-sm font-semibold transition-colors">
            View all <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        {carsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => <div key={i} className="card"><div className="shimmer h-48" /><div className="p-4 space-y-3"><div className="shimmer h-3 w-1/3 rounded" /><div className="shimmer h-5 w-2/3 rounded" /></div></div>)}
          </div>
        ) : featuredCars.length === 0 ? (
          <div className="text-center py-16 card p-10">
            <Car className="w-12 h-12 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-500 mb-4">No cars yet. Contact us to get started!</p>
            <a href="tel:+918800001234" className="btn-primary inline-flex gap-2"><Phone className="w-4 h-4" />Call Us</a>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {featuredCars.map((car, i) => <CarCard key={car.id} car={car} index={i} />)}
          </div>
        )}
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="py-16 px-6">
        <div className="text-center mb-12">
          <p className="section-title mb-2">How It Works</p>
          <h2 className="text-3xl font-bold font-display text-white">Book in 4 Simple Steps</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
          {HOW.map(({ n, title, desc }, i) => (
            <motion.div key={n} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }} viewport={{ once: true }}
              className="text-center relative">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600/20 to-violet-600/20 border border-indigo-500/20 flex items-center justify-center mx-auto mb-4">
                <span className="text-xl font-black font-display text-gradient">{n}</span>
              </div>
              <h3 className="font-bold text-white mb-1.5 font-display">{title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
              {i < 3 && <div className="hidden lg:block absolute top-7 left-[calc(100%-12px)] w-6 border-t-2 border-dashed border-white/10" />}
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="py-16 px-6 bg-dark-800/30">
        <div className="text-center mb-10">
          <p className="section-title mb-2">Why DriveEase</p>
          <h2 className="text-3xl font-bold font-display text-white">Everything You Need</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map(({ icon: Icon, title, desc, color, bg }, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }} viewport={{ once: true }} whileHover={{ y: -4 }}
              className="card p-6 group cursor-default">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4 shadow-glow-sm group-hover:shadow-glow-md transition-all`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-bold text-white font-display mb-1.5">{title}</h3>
              <p className="text-sm text-slate-500">{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/35 via-violet-900/25 to-dark-900" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-600/8 rounded-full blur-3xl" />
        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            {user ? (
              <>
                <h2 className="text-3xl sm:text-5xl font-bold font-display text-white mb-4">Welcome back, {user.name.split(' ')[0]}! 👋</h2>
                <p className="text-slate-400 text-lg mb-8">Ready for your next adventure? Browse our latest cars.</p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link to="/cars" className="btn-primary text-base px-8 py-4 gap-2">Browse Cars <ArrowRight className="w-5 h-5" /></Link>
                  <Link to="/bookings" className="btn-secondary text-base px-8 py-4">My Bookings</Link>
                </div>
              </>
            ) : (
              <>
                <h2 className="text-3xl sm:text-5xl font-bold font-display text-white mb-4">Ready to Drive?</h2>
                <p className="text-slate-400 text-lg mb-8">Join 10,000+ happy drivers. Sign up free in 30 seconds.</p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
                  <Link to="/register" className="btn-primary text-base px-8 py-4 gap-2">Get Started Free <ArrowRight className="w-5 h-5" /></Link>
                  <Link to="/cars" className="btn-secondary text-base px-8 py-4">Browse Cars</Link>
                </div>
              </>
            )}
            <a href="tel:+918800001234" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-400 transition-colors">
              <Phone className="w-4 h-4" />Need help? +91 88000 01234
            </a>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
