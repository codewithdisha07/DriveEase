import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, Trash2, X, Car, Search, Image } from 'lucide-react'
import api from '../../utils/api'
import toast from 'react-hot-toast'

const EMPTY = {
  name: '', brand: '', modelYear: new Date().getFullYear(),
  fuelType: 'Petrol', transmission: 'Manual', seats: 5,
  pricePerDay: '', driverCharge: 500, cityId: '',
  imageUrl: '', description: '', features: '', status: 'available',
}

const FUEL_TYPES    = ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG']
const TRANSMISSIONS = ['Manual', 'Automatic']
const STATUSES      = ['available', 'booked', 'maintenance']

// Smart default images per fuel type
const DEFAULT_IMAGES = {
  Electric: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800&q=80',
  Hybrid:   'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?w=800&q=80',
  Diesel:   'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=800&q=80',
  Petrol:   'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&q=80',
  CNG:      'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&q=80',
}

const STATUS_CLS = {
  available:   'badge-available',
  booked:      'badge-booked',
  maintenance: 'badge-maintenance',
}

export default function AdminCars() {
  const [cars, setCars]     = useState([])
  const [cities, setCities] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modal, setModal]   = useState(null)
  const [form, setForm]     = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(null)

  useEffect(() => {
    Promise.all([api.get('/cars'), api.get('/cities')])
      .then(([c, ci]) => { setCars(c.data.data || []); setCities(ci.data.data || []) })
      .finally(() => setLoading(false))
  }, [])

  const openAdd  = () => { setForm(EMPTY); setModal('add') }
  const openEdit = (car) => { setForm({ ...car, cityId: car.cityId || '' }); setModal('edit') }
  const close    = () => { setModal(null); setForm(EMPTY) }
  const set      = (k, v) => setForm(f => ({ ...f, [k]: v }))

  // Auto-fill image if empty when fuel type changes
  const setFuel = (v) => {
    setForm(f => ({
      ...f,
      fuelType: v,
      imageUrl: f.imageUrl || DEFAULT_IMAGES[v] || '',
    }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.name || !form.brand || !form.pricePerDay || !form.cityId) {
      toast.error('Name, brand, price and city are required')
      return
    }
    setSaving(true)
    try {
      if (modal === 'add') {
        const payload = { ...form, imageUrl: form.imageUrl || DEFAULT_IMAGES[form.fuelType] || '' }
        const res = await api.post('/cars', payload)
        setCars(prev => [res.data.data, ...prev])
        toast.success('Car added successfully! 🚗')
      } else {
        await api.put(`/cars/${form.id}`, form)
        setCars(prev => prev.map(c => c.id === form.id ? { ...c, ...form } : c))
        toast.success('Car updated!')
      }
      close()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving car')
    } finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this car? This cannot be undone.')) return
    setDeleting(id)
    try {
      await api.delete(`/cars/${id}`)
      setCars(prev => prev.filter(c => c.id !== id))
      toast.success('Car deleted')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error deleting')
    } finally { setDeleting(null) }
  }

  const filtered = cars.filter(c =>
    `${c.brand} ${c.name} ${c.fuelType}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <div>
          <h1 className="page-header flex items-center gap-2"><Car className="w-6 h-6 text-indigo-400" />Manage Cars</h1>
          <p className="text-slate-500 text-sm mt-1">{cars.length} cars in fleet</p>
        </div>
        <button onClick={openAdd} className="btn-primary gap-2">
          <Plus className="w-4 h-4" />Add Car
        </button>
      </div>

      {/* Search */}
      <div className="flex items-center gap-2.5 glass rounded-xl px-4 py-3 mb-5 max-w-sm">
        <Search className="w-4 h-4 text-slate-500 shrink-0" />
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search cars…" className="flex-1 bg-transparent outline-none text-sm text-white placeholder-slate-500" />
        {search && <button onClick={() => setSearch('')}><X className="w-4 h-4 text-slate-500 hover:text-white" /></button>}
      </div>

      {/* Cars Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.06] bg-white/[0.02]">
                {['Car', 'City', 'Fuel / Trans', 'Price/Day', 'Status', 'Rating', 'Actions'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="border-b border-white/[0.04]">
                    {[...Array(7)].map((_, j) => <td key={j} className="px-5 py-4"><div className="shimmer h-4 rounded w-20" /></td>)}
                  </tr>
                ))
              ) : filtered.map(car => (
                <tr key={car.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={car.imageUrl || DEFAULT_IMAGES[car.fuelType] || DEFAULT_IMAGES.Petrol}
                        alt={car.name}
                        className="w-12 h-9 object-cover rounded-lg bg-dark-600 shrink-0"
                        onError={e => { e.target.src = DEFAULT_IMAGES.Petrol }}
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-white truncate">{car.brand} {car.name}</p>
                        <p className="text-xs text-slate-500">{car.modelYear} · {car.seats} seats</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-slate-400 whitespace-nowrap">{car.cityName || '—'}</td>
                  <td className="px-5 py-4">
                    <p className="text-slate-300">{car.fuelType}</p>
                    <p className="text-xs text-slate-500">{car.transmission}</p>
                  </td>
                  <td className="px-5 py-4 font-semibold text-white whitespace-nowrap">
                    ₹{Number(car.pricePerDay || 0).toLocaleString('en-IN')}
                  </td>
                  <td className="px-5 py-4">
                    <span className={STATUS_CLS[car.status] || 'badge-available'}>{car.status}</span>
                  </td>
                  <td className="px-5 py-4">
                    {Number(car.totalReviews) > 0
                      ? <span className="text-amber-400 font-semibold">⭐ {Number(car.avgRating).toFixed(1)} ({car.totalReviews})</span>
                      : <span className="text-slate-600 text-xs">No reviews</span>
                    }
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(car)}
                        className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20 transition-all flex items-center justify-center">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleDelete(car.id)} disabled={deleting === car.id}
                        className="w-8 h-8 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 transition-all flex items-center justify-center disabled:opacity-40">
                        {deleting === car.id
                          ? <div className="w-3.5 h-3.5 border border-rose-400 border-t-transparent rounded-full animate-spin" />
                          : <Trash2 className="w-3.5 h-3.5" />
                        }
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && filtered.length === 0 && (
            <div className="text-center py-12 text-slate-600">No cars found</div>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {modal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto"
            onClick={e => e.target === e.currentTarget && close()}>
            <motion.div initial={{ scale: 0.93, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.93, opacity: 0 }}
              className="glass w-full max-w-2xl my-6">
              <div className="flex items-center justify-between p-5 border-b border-white/[0.08]">
                <h3 className="font-bold text-white font-display text-lg">
                  {modal === 'add' ? '🚗 Add New Car' : '✏️ Edit Car'}
                </h3>
                <button onClick={close} className="w-8 h-8 rounded-lg bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 flex items-center justify-center transition-all">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
                {/* Image Preview */}
                {form.imageUrl && (
                  <div className="relative h-32 rounded-xl overflow-hidden bg-dark-700">
                    <img src={form.imageUrl} alt="Preview" className="w-full h-full object-cover opacity-70"
                      onError={e => { e.target.style.display = 'none' }} />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Image className="w-8 h-8 text-slate-500" />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Brand *</label>
                    <input value={form.brand} onChange={e => set('brand', e.target.value)} className="input-field text-sm" placeholder="e.g. Toyota" required />
                  </div>
                  <div>
                    <label className="label">Model Name *</label>
                    <input value={form.name} onChange={e => set('name', e.target.value)} className="input-field text-sm" placeholder="e.g. Fortuner" required />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Fuel Type</label>
                    <select value={form.fuelType} onChange={e => setFuel(e.target.value)} className="input-field text-sm">
                      {FUEL_TYPES.map(f => <option key={f} className="bg-dark-800">{f}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label">Transmission</label>
                    <select value={form.transmission} onChange={e => set('transmission', e.target.value)} className="input-field text-sm">
                      {TRANSMISSIONS.map(t => <option key={t} className="bg-dark-800">{t}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="label">Year</label>
                    <input type="number" value={form.modelYear} onChange={e => set('modelYear', e.target.value)} className="input-field text-sm" min="2000" max="2030" />
                  </div>
                  <div>
                    <label className="label">Seats</label>
                    <input type="number" value={form.seats} onChange={e => set('seats', e.target.value)} className="input-field text-sm" min="2" max="15" />
                  </div>
                  <div>
                    <label className="label">Status</label>
                    <select value={form.status} onChange={e => set('status', e.target.value)} className="input-field text-sm">
                      {STATUSES.map(s => <option key={s} className="bg-dark-800">{s}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Price/Day (₹) *</label>
                    <input type="number" value={form.pricePerDay} onChange={e => set('pricePerDay', e.target.value)} className="input-field text-sm" placeholder="1500" required min="0" />
                  </div>
                  <div>
                    <label className="label">Driver Charge/Day (₹)</label>
                    <input type="number" value={form.driverCharge} onChange={e => set('driverCharge', e.target.value)} className="input-field text-sm" placeholder="500" min="0" />
                  </div>
                </div>

                <div>
                  <label className="label">City *</label>
                  <select value={form.cityId} onChange={e => set('cityId', e.target.value)} className="input-field text-sm" required>
                    <option value="" className="bg-dark-800">Select City</option>
                    {cities.map(c => <option key={c.id} value={c.id} className="bg-dark-800">{c.name}, {c.state}</option>)}
                  </select>
                </div>

                <div>
                  <label className="label">Image URL</label>
                  <input value={form.imageUrl} onChange={e => set('imageUrl', e.target.value)} className="input-field text-sm" placeholder="https://images.unsplash.com/…" />
                  <p className="text-xs text-slate-600 mt-1">Leave blank to use auto-selected image based on fuel type</p>
                </div>

                <div>
                  <label className="label">Description</label>
                  <textarea value={form.description} onChange={e => set('description', e.target.value)}
                    rows={2} className="input-field text-sm resize-none" placeholder="Describe the car…" />
                </div>

                <div>
                  <label className="label">Features (comma-separated)</label>
                  <input value={form.features} onChange={e => set('features', e.target.value)} className="input-field text-sm"
                    placeholder="AC, Sunroof, Bluetooth, ABS, Airbags" />
                </div>

                <div className="flex gap-3 pt-2 border-t border-white/[0.06]">
                  <button type="button" onClick={close} className="btn-secondary flex-1">Cancel</button>
                  <button type="submit" disabled={saving} className="btn-primary flex-1 gap-2 disabled:opacity-50">
                    {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : null}
                    {modal === 'add' ? 'Add Car' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
