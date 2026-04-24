import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Calendar, Search, X, IndianRupee } from 'lucide-react'
import api from '../../utils/api'
import toast from 'react-hot-toast'

const STATUS_OPTIONS = ['all', 'confirmed', 'completed', 'cancelled', 'pending']
const STATUS_CLS = {
  confirmed: 'badge-confirmed', cancelled: 'badge-cancelled',
  pending: 'badge-pending', completed: 'badge-completed',
}

export default function AdminBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading]   = useState(true)
  const [search, setSearch]     = useState('')
  const [filter, setFilter]     = useState('all')

  useEffect(() => {
    api.get('/bookings/all')
      .then(r => setBookings(r.data.data || []))
      .finally(() => setLoading(false))
  }, [])

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/bookings/${id}`, { action: 'status', status })
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b))
      toast.success(`Status updated to ${status}`)
    } catch { toast.error('Update failed') }
  }

  const filtered = bookings.filter(b => {
    const q = `${b.userName} ${b.carName} ${b.bookingId}`.toLowerCase()
    return q.includes(search.toLowerCase()) && (filter === 'all' || b.status === filter)
  })

  const revenue = bookings.filter(b => b.status !== 'cancelled').reduce((s, b) => s + Number(b.totalPrice || 0), 0)

  return (
    <div>
      <div className="mb-6">
        <h1 className="page-header flex items-center gap-2"><Calendar className="w-6 h-6 text-indigo-400" />All Bookings</h1>
        <p className="text-slate-500 text-sm mt-1">{bookings.length} total · Revenue: ₹{revenue.toLocaleString('en-IN')}</p>
      </div>

      {/* Search + Filter */}
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="flex items-center gap-2 glass rounded-xl px-4 py-2.5 flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-500" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search bookings…" className="flex-1 outline-none text-sm bg-transparent text-white placeholder-slate-500" />
          {search && <button onClick={() => setSearch('')}><X className="w-4 h-4 text-slate-500 hover:text-white" /></button>}
        </div>
        <div className="flex flex-wrap gap-2">
          {STATUS_OPTIONS.map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border capitalize transition-all ${
                filter === s
                  ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500/40'
                  : 'bg-white/[0.03] text-slate-400 border-white/[0.08] hover:text-white hover:border-white/20'
              }`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.06] bg-white/[0.02]">
                {['Booking ID', 'Customer', 'Car', 'Dates', 'Amount', 'Status', 'Contact', 'Action'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(6)].map((_, i) => (
                  <tr key={i} className="border-b border-white/[0.04]">
                    {[...Array(9)].map((_, j) => <td key={j} className="px-4 py-4"><div className="shimmer h-4 rounded w-16" /></td>)}
                  </tr>
                ))
              ) : filtered.map(b => (
                <tr key={b.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-indigo-400 whitespace-nowrap">{b.bookingId}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                        {b.userName?.[0] || '?'}
                      </div>
                      <div className="min-w-0">
                        <p className="text-slate-300 truncate max-w-[100px]">{b.userName}</p>
                        <p className="text-xs text-slate-600 truncate max-w-[100px]">{b.userEmail}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-300 whitespace-nowrap">{b.carBrand} {b.carName}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs whitespace-nowrap">{b.pickupDate}<br />{b.returnDate}</td>
                  <td className="px-4 py-3 text-slate-400 text-center">{b.totalDays}</td>
                  <td className="px-4 py-3 font-semibold text-white whitespace-nowrap">₹{Number(b.totalPrice || 0).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3">
                    <span className={STATUS_CLS[b.status] || 'badge-confirmed'}>{b.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={b.paymentStatus === 'paid' ? 'badge-paid' : b.paymentStatus === 'refunded' ? 'badge-booked' : 'badge-pending'}>
                      {b.paymentStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <select value={b.status} onChange={e => updateStatus(b.id, e.target.value)}
                      className="bg-white/[0.05] border border-white/[0.1] text-slate-300 text-xs rounded-lg px-2 py-1.5 outline-none cursor-pointer hover:border-indigo-500/40 transition-all">
                      {['pending', 'confirmed', 'completed', 'cancelled'].map(s => (
                        <option key={s} value={s} className="bg-dark-800 capitalize">{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && filtered.length === 0 && (
            <div className="text-center py-12 text-slate-600">No bookings found</div>
          )}
        </div>
      </div>
    </div>
  )
}
