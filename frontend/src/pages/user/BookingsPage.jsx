import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, Car, X, CheckCircle, XCircle, AlertCircle, Clock, IndianRupee, RefreshCw, Banknote, CreditCard, MapPin, Phone } from 'lucide-react'
import api from '../../utils/api'
import toast from 'react-hot-toast'

const STATUS = {
  confirmed: { icon: CheckCircle, label: 'Confirmed',  cls: 'bg-blue-500/15 text-blue-400 border border-blue-500/25'    },
  cancelled: { icon: XCircle,     label: 'Cancelled',  cls: 'bg-slate-500/15 text-slate-400 border border-slate-500/25' },
  pending:   { icon: Clock,       label: 'Pending',    cls: 'bg-amber-500/15 text-amber-400 border border-amber-500/25' },
  completed: { icon: AlertCircle, label: 'Completed',  cls: 'bg-violet-500/15 text-violet-400 border border-violet-500/25' },
}
const PAYMENT = {
  paid:     { label: 'Paid',     cls: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25' },
  pending:  { label: 'Pending',  cls: 'bg-amber-500/15 text-amber-400 border border-amber-500/25'       },
  refunded: { label: 'Refunded', cls: 'bg-sky-500/15 text-sky-400 border border-sky-500/25'             },
}
const CAR_FALLBACK = 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=300&q=75'
const TABS = ['all', 'confirmed', 'pending', 'completed', 'cancelled']

export default function BookingsPage() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('all')
  const [cancelling, setCancelling] = useState(null)
  const [expanded, setExpanded] = useState(null)

  useEffect(() => {
    api.get('/bookings').then(r => setBookings(r.data.data || [])).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const cancel = async (id) => {
    if (!confirm('Cancel this booking? Refund will be initiated if paid online.')) return
    setCancelling(id)
    try {
      await api.post('/payments/refund', { bookingId: id })
      setBookings(p => p.map(b => b.id === id ? { ...b, status: 'cancelled', paymentStatus: 'refunded' } : b))
      toast.success('Cancelled & refund initiated 💰')
    } catch {
      try {
        await api.put(`/bookings/${id}`, { action: 'cancel' })
        setBookings(p => p.map(b => b.id === id ? { ...b, status: 'cancelled' } : b))
        toast.success('Booking cancelled')
      } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    } finally { setCancelling(null) }
  }

  const filtered = tab === 'all' ? bookings : bookings.filter(b => b.status === tab)

  return (
    <div className="min-h-screen bg-dark-900 py-8 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/25 flex items-center justify-center">
            <Calendar className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-display text-white">My Bookings</h1>
            <p className="text-sm text-slate-500">{bookings.length} total booking{bookings.length !== 1 ? 's' : ''}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 flex-wrap mb-6">
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition-all border ${tab === t ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40' : 'bg-white/[0.04] text-slate-400 border-white/[0.08] hover:text-white'}`}>
              {t} {t !== 'all' && <span className="ml-1 opacity-60">({bookings.filter(b => b.status === t).length})</span>}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="card h-28 shimmer" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 card p-10">
            <Car className="w-14 h-14 text-slate-700 mx-auto mb-4" />
            <h3 className="text-xl font-bold font-display text-white mb-2">{tab === 'all' ? 'No bookings yet' : `No ${tab} bookings`}</h3>
            <p className="text-slate-500 mb-6">Start your journey by booking a car today.</p>
            <Link to="/cars" className="btn-primary inline-flex">Browse Cars</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map(b => {
              const st = STATUS[b.status] || STATUS.pending
              const py = PAYMENT[b.paymentStatus] || PAYMENT.pending
              const Icon = st.icon
              const isExpanded = expanded === b.id

              return (
                <div key={b.id} className="card overflow-hidden">
                  <div className="p-5">
                    <div className="flex flex-col sm:flex-row gap-4">
                      <img src={b.carImageUrl || CAR_FALLBACK} alt={b.carName}
                        className="w-full sm:w-32 h-20 object-cover rounded-xl shrink-0 bg-dark-600"
                        onError={e => { e.target.src = CAR_FALLBACK }} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-2 flex-wrap">
                          <div>
                            <p className="text-[10px] text-slate-600 font-mono">{b.bookingId || `BK-${b.id}`}</p>
                            <h3 className="font-bold text-white">{b.carBrand} {b.carName}</h3>
                          </div>
                          {/* Single status badge - booking status only */}
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${st.cls}`}>
                            <Icon className="w-3.5 h-3.5" />{st.label}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 mb-3">
                          <span>📅 {b.pickupDate} → {b.returnDate}</span>
                          <span>🗓️ {b.totalDays}d</span>
                          {b.withDriver && <span>👤 With Driver</span>}
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-0.5">
                              <IndianRupee className="w-3.5 h-3.5 text-white" />
                              <span className="text-base font-bold text-white">{Number(b.totalPrice || 0).toLocaleString('en-IN')}</span>
                            </div>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${py.cls}`}>{py.label}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button onClick={() => setExpanded(isExpanded ? null : b.id)}
                              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
                              {isExpanded ? 'Less ↑' : 'Details ↓'}
                            </button>
                            {b.status === 'confirmed' && (
                              <button onClick={() => cancel(b.id)} disabled={cancelling === b.id}
                                className="flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 font-medium transition-colors disabled:opacity-40">
                                {cancelling === b.id ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <X className="w-3.5 h-3.5" />}
                                Cancel
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Expanded details */}
                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t border-white/[0.06] grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {b.phone && (
                          <div className="flex items-center gap-2 text-sm">
                            <Phone className="w-4 h-4 text-indigo-400 shrink-0" />
                            <div>
                              <p className="text-slate-500 text-xs">Contact</p>
                              <p className="text-white">{b.phone}</p>
                            </div>
                          </div>
                        )}
                        {b.address && (
                          <div className="flex items-start gap-2 text-sm">
                            <MapPin className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                            <div>
                              <p className="text-slate-500 text-xs">Pickup Address</p>
                              <p className="text-white text-xs leading-relaxed">{b.address}</p>
                            </div>
                          </div>
                        )}
                        <div className="flex items-center gap-2 text-sm">
                          {b.paymentStatus === 'paid' ? <CreditCard className="w-4 h-4 text-indigo-400" /> : <Banknote className="w-4 h-4 text-emerald-400" />}
                          <div>
                            <p className="text-slate-500 text-xs">Payment Method</p>
                            <p className="text-white">{b.paymentStatus === 'paid' ? 'Paid Online' : 'Cash on Delivery'}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
