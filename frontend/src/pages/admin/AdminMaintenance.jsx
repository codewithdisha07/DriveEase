import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Wrench, Plus, X, Search } from 'lucide-react'
import api from '../../utils/api'
import toast from 'react-hot-toast'

const EMPTY = { carId: '', serviceType: '', description: '', serviceDate: '', nextServiceDate: '', cost: '', mechanicName: '', status: 'scheduled' }

const STATUS_CLS = { scheduled: 'badge-booked', in_progress: 'badge-confirmed', completed: 'badge-completed' }

export default function AdminMaintenance() {
  const [records, setRecords] = useState([])
  const [cars, setCars]       = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal]     = useState(false)
  const [form, setForm]       = useState(EMPTY)
  const [saving, setSaving]   = useState(false)
  const [search, setSearch]   = useState('')

  useEffect(() => {
    Promise.all([api.get('/maintenance'), api.get('/cars')])
      .then(([m, c]) => { setRecords(m.data.data || []); setCars(c.data.data || []) })
      .finally(() => setLoading(false))
  }, [])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.carId || !form.serviceType) { toast.error('Car and service type required'); return }
    setSaving(true)
    try {
      const res = await api.post('/maintenance', form)
      setRecords(prev => [res.data.data, ...prev])
      toast.success('Maintenance record added!')
      setModal(false)
      setForm(EMPTY)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving')
    } finally { setSaving(false) }
  }

  const filtered = records.filter(r =>
    `${r.serviceType} ${r.mechanicName || ''}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <div>
          <h1 className="page-header flex items-center gap-2"><Wrench className="w-6 h-6 text-indigo-400" />Maintenance</h1>
          <p className="text-slate-500 text-sm mt-1">{records.length} records</p>
        </div>
        <button onClick={() => setModal(true)} className="btn-primary gap-2">
          <Plus className="w-4 h-4" />Add Record
        </button>
      </div>

      <div className="flex items-center gap-2.5 glass rounded-xl px-4 py-3 mb-5 max-w-sm">
        <Search className="w-4 h-4 text-slate-500 shrink-0" />
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search records…" className="flex-1 bg-transparent outline-none text-sm text-white placeholder-slate-500" />
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.06] bg-white/[0.02]">
                {['Car', 'Service Type', 'Date', 'Next Service', 'Cost', 'Mechanic', 'Status'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(4)].map((_, i) => (
                  <tr key={i} className="border-b border-white/[0.04]">
                    {[...Array(7)].map((_, j) => <td key={j} className="px-5 py-4"><div className="shimmer h-4 rounded w-20" /></td>)}
                  </tr>
                ))
              ) : filtered.map(r => (
                <tr key={r.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                  <td className="px-5 py-4 text-slate-300 whitespace-nowrap">Car #{r.carId || r.car_id}</td>
                  <td className="px-5 py-4 font-medium text-white">{r.serviceType || r.service_type}</td>
                  <td className="px-5 py-4 text-slate-400 text-xs">{r.serviceDate || r.service_date || '—'}</td>
                  <td className="px-5 py-4 text-slate-400 text-xs">{r.nextServiceDate || r.next_service_date || '—'}</td>
                  <td className="px-5 py-4 text-white font-semibold">
                    {r.cost ? `₹${Number(r.cost).toLocaleString('en-IN')}` : '—'}
                  </td>
                  <td className="px-5 py-4 text-slate-400">{r.mechanicName || r.mechanic_name || '—'}</td>
                  <td className="px-5 py-4">
                    <span className={STATUS_CLS[r.status] || 'badge-booked'}>{r.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && filtered.length === 0 && (
            <div className="text-center py-12 text-slate-600">No records found</div>
          )}
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {modal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4"
            onClick={e => e.target === e.currentTarget && setModal(false)}>
            <motion.div initial={{ scale: 0.93, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.93, opacity: 0 }}
              className="glass w-full max-w-lg">
              <div className="flex items-center justify-between p-5 border-b border-white/[0.08]">
                <h3 className="font-bold text-white font-display">🔧 Add Maintenance Record</h3>
                <button onClick={() => setModal(false)} className="w-8 h-8 rounded-lg bg-white/5 text-slate-400 hover:text-white flex items-center justify-center">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleSave} className="p-5 space-y-4">
                <div>
                  <label className="label">Car *</label>
                  <select value={form.carId} onChange={e => set('carId', e.target.value)} className="input-field text-sm" required>
                    <option value="" className="bg-dark-800">Select Car</option>
                    {cars.map(c => <option key={c.id} value={c.id} className="bg-dark-800">{c.brand} {c.name}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Service Type *</label>
                    <input value={form.serviceType} onChange={e => set('serviceType', e.target.value)} className="input-field text-sm" placeholder="Oil Change" required />
                  </div>
                  <div>
                    <label className="label">Mechanic</label>
                    <input value={form.mechanicName} onChange={e => set('mechanicName', e.target.value)} className="input-field text-sm" placeholder="Name" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Service Date</label>
                    <input type="date" value={form.serviceDate} onChange={e => set('serviceDate', e.target.value)} className="input-field text-sm" />
                  </div>
                  <div>
                    <label className="label">Next Service</label>
                    <input type="date" value={form.nextServiceDate} onChange={e => set('nextServiceDate', e.target.value)} className="input-field text-sm" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Cost (₹)</label>
                    <input type="number" value={form.cost} onChange={e => set('cost', e.target.value)} className="input-field text-sm" placeholder="2500" />
                  </div>
                  <div>
                    <label className="label">Status</label>
                    <select value={form.status} onChange={e => set('status', e.target.value)} className="input-field text-sm">
                      <option value="scheduled" className="bg-dark-800">Scheduled</option>
                      <option value="in_progress" className="bg-dark-800">In Progress</option>
                      <option value="completed" className="bg-dark-800">Completed</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="label">Description</label>
                  <textarea value={form.description} onChange={e => set('description', e.target.value)}
                    rows={2} className="input-field text-sm resize-none" placeholder="Details…" />
                </div>
                <div className="flex gap-3 pt-2 border-t border-white/[0.06]">
                  <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1">Cancel</button>
                  <button type="submit" disabled={saving} className="btn-primary flex-1 gap-2 disabled:opacity-50">
                    {saving && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                    Add Record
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
