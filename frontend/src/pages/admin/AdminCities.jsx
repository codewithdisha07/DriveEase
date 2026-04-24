import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { MapPin, Plus, Trash2, X } from 'lucide-react'
import api from '../../utils/api'
import toast from 'react-hot-toast'

export default function AdminCities() {
  const [cities, setCities]   = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal]     = useState(false)
  const [form, setForm]       = useState({ name: '', state: '' })
  const [saving, setSaving]   = useState(false)
  const [deleting, setDeleting] = useState(null)

  useEffect(() => {
    api.get('/cities').then(r => setCities(r.data.data || [])).finally(() => setLoading(false))
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.name) { toast.error('City name is required'); return }
    setSaving(true)
    try {
      const res = await api.post('/cities', form)
      setCities(prev => [...prev, res.data.data].sort((a, b) => a.name.localeCompare(b.name)))
      toast.success('City added!')
      setModal(false)
      setForm({ name: '', state: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error adding city')
    } finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this city? All cars in this city will be affected.')) return
    setDeleting(id)
    try {
      await api.delete(`/cities/${id}`)
      setCities(prev => prev.filter(c => c.id !== id))
      toast.success('City deleted')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error deleting city')
    } finally { setDeleting(null) }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-header flex items-center gap-2"><MapPin className="w-6 h-6 text-indigo-400" />Cities</h1>
          <p className="text-slate-500 text-sm mt-1">{cities.length} cities configured</p>
        </div>
        <button onClick={() => setModal(true)} className="btn-primary gap-2">
          <Plus className="w-4 h-4" />Add City
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {loading ? (
          [...Array(8)].map((_, i) => <div key={i} className="card h-24 shimmer" />)
        ) : cities.map((c, i) => (
          <motion.div key={c.id} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
            className="card p-4 flex items-center justify-between group">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/20 flex items-center justify-center text-xl">
                📍
              </div>
              <div>
                <p className="font-semibold text-white">{c.name}</p>
                <p className="text-xs text-slate-500">{c.state || 'India'}</p>
              </div>
            </div>
            <button onClick={() => handleDelete(c.id)} disabled={deleting === c.id}
              className="w-8 h-8 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 disabled:opacity-40">
              {deleting === c.id
                ? <div className="w-3.5 h-3.5 border border-rose-400 border-t-transparent rounded-full animate-spin" />
                : <Trash2 className="w-3.5 h-3.5" />
              }
            </button>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {modal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4"
            onClick={e => e.target === e.currentTarget && setModal(false)}>
            <motion.div initial={{ scale: 0.93, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.93, opacity: 0 }}
              className="glass w-full max-w-sm">
              <div className="flex items-center justify-between p-5 border-b border-white/[0.08]">
                <h3 className="font-bold text-white font-display">📍 Add City</h3>
                <button onClick={() => setModal(false)} className="w-8 h-8 rounded-lg bg-white/5 text-slate-400 hover:text-white flex items-center justify-center">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleSave} className="p-5 space-y-4">
                <div>
                  <label className="label">City Name *</label>
                  <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    className="input-field" placeholder="e.g. Mumbai" required />
                </div>
                <div>
                  <label className="label">State</label>
                  <input value={form.state} onChange={e => setForm(f => ({ ...f, state: e.target.value }))}
                    className="input-field" placeholder="e.g. Maharashtra" />
                </div>
                <div className="flex gap-3 pt-2 border-t border-white/[0.06]">
                  <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1">Cancel</button>
                  <button type="submit" disabled={saving} className="btn-primary flex-1 gap-2 disabled:opacity-50">
                    {saving && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                    Add City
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
