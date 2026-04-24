import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Car, Calendar, Users, Star, TrendingUp, IndianRupee, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react'
import api from '../../utils/api'

const STATUS_CLS = {
  confirmed: 'badge-confirmed', cancelled: 'badge-cancelled',
  pending: 'badge-pending', completed: 'badge-completed',
}

export default function AdminDashboard() {
  const [data, setData] = useState({ cars: [], bookings: [], users: [], reviews: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/cars').then(r => r.data.data || []),
      api.get('/bookings/all').then(r => r.data.data || []),
      api.get('/auth/users').then(r => r.data.data || []),
      api.get('/reviews').then(r => r.data.data || []),
    ]).then(([cars, bookings, users, reviews]) => {
      setData({ cars, bookings, users, reviews })
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  const revenue   = data.bookings.filter(b => b.status !== 'cancelled').reduce((s, b) => s + Number(b.totalPrice || 0), 0)
  const confirmed = data.bookings.filter(b => b.status === 'confirmed').length
  const completed = data.bookings.filter(b => b.status === 'completed').length
  const cancelled = data.bookings.filter(b => b.status === 'cancelled').length
  const available = data.cars.filter(c => c.status === 'available').length

  const statCards = [
    { label: 'Total Revenue',    value: `₹${(revenue/1000).toFixed(1)}K`, icon: TrendingUp, color: 'from-indigo-600 to-violet-600', glow: 'shadow-glow-sm' },
    { label: 'Total Cars',       value: available + ' avail.',            icon: Car,         color: 'from-blue-600 to-indigo-600' },
    { label: 'Total Bookings',   value: data.bookings.length,             icon: Calendar,    color: 'from-violet-600 to-purple-600' },
    { label: 'Registered Users', value: data.users.length,                icon: Users,       color: 'from-emerald-600 to-teal-600' },
    { label: 'Total Reviews',    value: data.reviews.length,              icon: Star,        color: 'from-amber-600 to-orange-600' },
  ]

  const bookingStats = [
    { label: 'Confirmed', value: confirmed, icon: CheckCircle, cls: 'text-blue-400',   bg: 'bg-blue-500/10'   },
    { label: 'Completed', value: completed, icon: AlertCircle, cls: 'text-violet-400', bg: 'bg-violet-500/10' },
    { label: 'Cancelled', value: cancelled, icon: XCircle,     cls: 'text-rose-400',   bg: 'bg-rose-500/10'   },
    { label: 'Pending',   value: data.bookings.filter(b=>b.status==='pending').length, icon: Clock, cls: 'text-amber-400', bg: 'bg-amber-500/10' },
  ]

  const recentBookings = data.bookings.slice(0, 10)

  return (
    <div>
      <div className="mb-8">
        <h1 className="page-header">Dashboard Overview</h1>
        <p className="text-slate-500 text-sm mt-1">Welcome back! Here's your platform at a glance.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        {statCards.map(({ label, value, icon: Icon, color, glow }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ delay: i * 0.07 }}
            className={`card p-5 flex items-center gap-4 ${glow || ''}`}>
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shadow-glow-sm shrink-0`}>
              <Icon className="w-6 h-6 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-xl font-bold font-display text-white truncate">
                {loading ? <span className="shimmer inline-block w-12 h-6 rounded" /> : value}
              </p>
              <p className="text-xs text-slate-500 truncate">{label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Booking Status Breakdown */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {bookingStats.map(({ label, value, icon: Icon, cls, bg }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ delay: 0.35 + i * 0.07 }}
            className="card p-4 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center shrink-0`}>
              <Icon className={`w-5 h-5 ${cls}`} />
            </div>
            <div>
              <p className={`text-2xl font-bold font-display ${cls}`}>{loading ? '—' : value}</p>
              <p className="text-xs text-slate-500">{label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Recent Bookings Table */}
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
        transition={{ delay: 0.5 }} className="card">
        <div className="flex items-center justify-between p-5 border-b border-white/[0.06]">
          <h2 className="font-bold font-display text-white">Recent Bookings</h2>
          <span className="text-xs text-slate-500 bg-white/[0.04] border border-white/[0.08] px-2.5 py-1 rounded-full">
            {recentBookings.length} latest
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.06] bg-white/[0.02]">
                {['Booking ID', 'Customer', 'Car', 'Dates', 'Amount', 'Status', 'Payment'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="border-b border-white/[0.04]">
                    {[...Array(7)].map((_, j) => (
                      <td key={j} className="px-5 py-4"><div className="shimmer h-4 rounded w-20" /></td>
                    ))}
                  </tr>
                ))
              ) : recentBookings.map(b => (
                <tr key={b.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                  <td className="px-5 py-4 font-mono text-xs text-indigo-400">{b.bookingId}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                        {b.userName?.[0] || '?'}
                      </div>
                      <span className="text-slate-300 truncate max-w-[100px]">{b.userName}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-slate-300 whitespace-nowrap">{b.carBrand} {b.carName}</td>
                  <td className="px-5 py-4 text-slate-500 text-xs whitespace-nowrap">{b.pickupDate} → {b.returnDate}</td>
                  <td className="px-5 py-4 font-semibold text-white whitespace-nowrap">₹{Number(b.totalPrice || 0).toLocaleString('en-IN')}</td>
                  <td className="px-5 py-4"><span className={STATUS_CLS[b.status] || 'badge-confirmed'}>{b.status}</span></td>
                  <td className="px-5 py-4">
                    <span className={b.paymentStatus === 'paid' ? 'badge-paid' : b.paymentStatus === 'refunded' ? 'badge-booked' : 'badge-pending'}>
                      {b.paymentStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && recentBookings.length === 0 && (
            <div className="text-center py-12 text-slate-600">No bookings yet</div>
          )}
        </div>
      </motion.div>
    </div>
  )
}
