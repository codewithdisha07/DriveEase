import { useState, useEffect, useCallback } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, SlidersHorizontal, X, Phone, MessageCircle, Car } from 'lucide-react'
import { useCity } from '../../context/CityContext'
import api from '../../utils/api'
import CarCard from '../../components/user/CarCard'

const FUEL_TYPES    = ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG']
const TRANSMISSIONS = ['Manual', 'Automatic']

const CATEGORY_FILTERS = {
  'SUVs':       { search: 'SUV' },
  'Electric':   { fuelType: 'Electric' },
  'Luxury':     { search: 'BMW' },
  'Sedans':     { search: 'City' },
  'MPVs':       { search: 'Innova' },
  'Hatchbacks': { search: 'WagonR' },
}

export default function CarsPage() {
  const { cities, selectedCity } = useCity()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [cars, setCars] = useState([])
  const [loading, setLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)

  const [filters, setFilters] = useState({
    search:       searchParams.get('search') || '',
    cityId:       searchParams.get('cityId') || (selectedCity?.id || ''),
    fuelType:     searchParams.get('fuelType') || '',
    transmission: searchParams.get('transmission') || '',
    minPrice:     '',
    maxPrice:     '',
    sort:         'newest',
  })

  const fetchCars = useCallback(async () => {
    setLoading(true)
    try {
      const p = new URLSearchParams()
      Object.entries(filters).forEach(([k, v]) => { if (v) p.set(k, v) })
      const res = await api.get(`/cars?${p}`)
      setCars(res.data.data || [])
    } catch { setCars([]) }
    finally { setLoading(false) }
  }, [filters])

  useEffect(() => { fetchCars() }, [fetchCars])
  useEffect(() => {
    if (selectedCity) setFilters(f => ({ ...f, cityId: selectedCity.id }))
  }, [selectedCity])

  const set = (key, val) => setFilters(f => ({ ...f, [key]: val }))
  const clear = () => setFilters({ search: '', cityId: '', fuelType: '', transmission: '', minPrice: '', maxPrice: '', sort: 'newest' })

  const activeCount = [filters.cityId, filters.fuelType, filters.transmission, filters.minPrice, filters.maxPrice].filter(Boolean).length

  const FUEL_PILLS = [
    { label: 'All',      val: '',         icon: '🚗' },
    { label: 'Petrol',   val: 'Petrol',   icon: '⛽' },
    { label: 'Diesel',   val: 'Diesel',   icon: '🛢️' },
    { label: 'Electric', val: 'Electric', icon: '⚡' },
    { label: 'Hybrid',   val: 'Hybrid',   icon: '🔋' },
    { label: 'CNG',      val: 'CNG',      icon: '💨' },
  ]

  return (
    <div className="min-h-screen bg-dark-900">
      {/* Header */}
      <div className="border-b border-white/[0.06] bg-dark-800/50 backdrop-blur-xl py-6 px-6">
        <h1 className="text-2xl font-bold font-display text-white mb-0.5">Browse Cars</h1>
        <p className="text-slate-500 text-sm">{loading ? 'Loading…' : `${cars.length} cars available`}</p>
      </div>

      <div className="px-4 sm:px-6 py-6">
        {/* Search Row */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="flex items-center gap-2.5 flex-1 glass rounded-xl px-4 py-3">
            <Search className="w-4 h-4 text-slate-500 shrink-0" />
            <input type="text" placeholder="Search by name or brand…" value={filters.search}
              onChange={e => set('search', e.target.value)}
              className="flex-1 bg-transparent outline-none text-sm text-white placeholder-slate-500" />
            {filters.search && <button onClick={() => set('search', '')}><X className="w-4 h-4 text-slate-500 hover:text-white" /></button>}
          </div>
          <select value={filters.sort} onChange={e => set('sort', e.target.value)}
            className="glass rounded-xl px-4 py-3 text-sm text-slate-300 outline-none appearance-none cursor-pointer">
            <option value="newest" className="bg-dark-800">Newest First</option>
            <option value="price_asc" className="bg-dark-800">Price: Low → High</option>
            <option value="price_desc" className="bg-dark-800">Price: High → Low</option>
            <option value="rating" className="bg-dark-800">Top Rated</option>
          </select>
          <button onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium transition-all ${showFilters || activeCount > 0 ? 'bg-indigo-600/20 border-indigo-500/40 text-indigo-300' : 'bg-white/[0.04] border-white/[0.08] text-slate-400 hover:text-white'}`}>
            <SlidersHorizontal className="w-4 h-4" />
            Filters {activeCount > 0 && <span className="bg-indigo-500 text-white text-xs px-1.5 py-0.5 rounded-full">{activeCount}</span>}
          </button>
        </div>

        {/* Filter Panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mb-4">
              <div className="glass rounded-2xl p-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="label">City</label>
                    <select value={filters.cityId} onChange={e => set('cityId', e.target.value)} className="input-field text-sm">
                      <option value="" className="bg-dark-800">All Cities</option>
                      {cities.map(c => <option key={c.id} value={c.id} className="bg-dark-800">{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label">Transmission</label>
                    <select value={filters.transmission} onChange={e => set('transmission', e.target.value)} className="input-field text-sm">
                      <option value="" className="bg-dark-800">Any</option>
                      {TRANSMISSIONS.map(t => <option key={t} className="bg-dark-800">{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label">Min Price/Day (₹)</label>
                    <input type="number" placeholder="0" value={filters.minPrice} onChange={e => set('minPrice', e.target.value)} className="input-field text-sm" />
                  </div>
                  <div>
                    <label className="label">Max Price/Day (₹)</label>
                    <input type="number" placeholder="99999" value={filters.maxPrice} onChange={e => set('maxPrice', e.target.value)} className="input-field text-sm" />
                  </div>
                </div>
                <div className="flex justify-end mt-4">
                  <button onClick={clear} className="text-sm text-slate-500 hover:text-rose-400 font-medium transition-colors flex items-center gap-1">
                    <X className="w-4 h-4" />Clear All
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Fuel Filters */}
        <div className="flex flex-wrap gap-2 mb-6">
          {FUEL_PILLS.map(({ label, val, icon }) => (
            <button key={label} onClick={() => set('fuelType', val)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${filters.fuelType === val ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40' : 'bg-white/[0.04] text-slate-400 border-white/[0.08] hover:text-white hover:border-white/20'}`}>
              {icon} {label}
            </button>
          ))}
        </div>

        {/* Cars Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card">
                <div className="shimmer h-48" />
                <div className="p-4 space-y-3">
                  <div className="shimmer h-3 w-1/3 rounded" />
                  <div className="shimmer h-5 w-2/3 rounded" />
                  <div className="shimmer h-3 w-full rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : cars.length === 0 ? (
          <div className="text-center py-20 card p-10 max-w-lg mx-auto">
            <div className="text-6xl mb-4">🚗</div>
            <h3 className="text-xl font-bold font-display text-white mb-2">No cars found</h3>
            <p className="text-slate-500 mb-6 text-sm">
              No cars match your current filters. Try adjusting your search or contact us — we may have the car you need!
            </p>
            <button onClick={clear} className="btn-primary mb-6">Clear Filters</button>
            <div className="border-t border-white/[0.06] pt-6 space-y-3">
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-widest">Need help? Contact us</p>
              <a href="tel:+918800001234"
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium hover:bg-emerald-500/20 transition-all">
                <Phone className="w-4 h-4" />+91 88000 01234
              </a>
              <a href="https://wa.me/918800001234" target="_blank" rel="noreferrer"
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 text-sm font-medium hover:bg-green-500/20 transition-all">
                <MessageCircle className="w-4 h-4" />WhatsApp Us
              </a>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {cars.map((car, i) => <CarCard key={car.id} car={car} index={i} />)}
          </div>
        )}
      </div>
    </div>
  )
}
