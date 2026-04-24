import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Calendar, Users, CheckCircle, CreditCard, Loader2, Banknote, ChevronRight, Phone, MapPin } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import api from '../../utils/api'
import toast from 'react-hot-toast'

function loadRazorpay() {
  return new Promise(resolve => {
    if (window.Razorpay) return resolve(true)
    const s = document.createElement('script')
    s.src = 'https://checkout.razorpay.com/v1/checkout.js'
    s.onload = () => resolve(true)
    s.onerror = () => resolve(false)
    document.body.appendChild(s)
  })
}

export default function BookingModal({ car, onClose }) {
  const { user } = useAuth()
  const today = new Date().toISOString().split('T')[0]
  const [step, setStep] = useState('form') // form | payment | paying | success
  const [form, setForm] = useState({
    pickupDate: today, returnDate: '', withDriver: false,
    phone: user?.phone || '', address: ''
  })
  const [booking, setBooking] = useState(null)
  const [rzpKey, setRzpKey] = useState('')
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  useEffect(() => {
    api.get('/payments/key').then(r => setRzpKey(r.data.data?.keyId || '')).catch(() => {})
  }, [])

  const days = form.returnDate && form.pickupDate
    ? Math.max(0, Math.ceil((new Date(form.returnDate) - new Date(form.pickupDate)) / 86400000)) : 0
  const basePrice   = days * Number(car.pricePerDay || 0)
  const driverPrice = form.withDriver ? days * Number(car.driverCharge || 500) : 0
  const total       = basePrice + driverPrice

  const validate = () => {
    if (!form.pickupDate || !form.returnDate) { toast.error('Select pickup & return dates'); return false }
    if (days <= 0) { toast.error('Return must be after pickup'); return false }
    if (!form.phone.trim()) { toast.error('Phone number is required'); return false }
    if (!form.address.trim()) { toast.error('Pickup address is required'); return false }
    return true
  }

  const createBooking = async () => {
    const res = await api.post('/bookings', {
      carId: car.id, pickupDate: form.pickupDate, returnDate: form.returnDate,
      withDriver: form.withDriver, pricePerDay: Number(car.pricePerDay),
      driverCharge: Number(car.driverCharge || 500),
      phone: form.phone, address: form.address,
    })
    return res.data.data
  }

  const handleCash = async () => {
    setStep('paying')
    try {
      const b = await createBooking()
      setBooking({ ...b, paymentMethod: 'Cash on Delivery' })
      setStep('success')
      toast.success('Booking confirmed! Pay cash at pickup. 🚗')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed')
      setStep('payment')
    }
  }

  const handleRazorpay = async () => {
    setStep('paying')
    try {
      const b = await createBooking()
      const orderRes = await api.post('/payments/create-order', { bookingId: b.id })
      const { orderId, amount, currency, keyId } = orderRes.data.data
      const loaded = await loadRazorpay()
      if (!loaded) { toast.error('Payment gateway failed'); setStep('payment'); return }
      new window.Razorpay({
        key: keyId || rzpKey, amount, currency,
        name: 'DriveEase',
        description: `${car.brand} ${car.name} · ${days} days`,
        order_id: orderId,
        theme: { color: '#6366f1' },
        handler: async (response) => {
          try {
            await api.post('/payments/verify', {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              bookingId: b.id,
            })
            setBooking({ ...b, paymentStatus: 'paid', paymentMethod: 'Razorpay' })
            setStep('success')
            toast.success('Payment successful! 🎉')
          } catch { toast.error('Verification failed'); setStep('payment') }
        },
        modal: { ondismiss: () => { setBooking({ ...b, paymentMethod: 'Razorpay' }); setStep('success'); toast('Payment pending.', { icon: 'ℹ️' }) } },
      }).open()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed')
      setStep('payment')
    }
  }

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto"
        onClick={e => e.target === e.currentTarget && step !== 'paying' && onClose()}>
        <motion.div initial={{ scale: 0.92, opacity: 0, y: 24 }} animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0 }} transition={{ type: 'spring', duration: 0.4 }}
          className="glass w-full max-w-md my-4 overflow-hidden">

          {/* SUCCESS */}
          {step === 'success' && booking && (
            <div className="p-8 text-center">
              <motion.div initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', delay: 0.1 }}>
                <div className="w-20 h-20 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-10 h-10 text-emerald-400" />
                </div>
              </motion.div>
              <h3 className="text-2xl font-bold font-display text-white mb-1">Booking Confirmed!</h3>
              <p className="text-slate-400 text-sm mb-6">Your ride is booked successfully.</p>
              <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-4 text-left space-y-2.5 mb-6">
                {[
                  ['Booking ID', booking.bookingId || `#${booking.id}`, 'text-indigo-400 font-mono text-xs'],
                  ['Car', `${car.brand} ${car.name}`, 'text-white font-semibold'],
                  ['Pickup', form.pickupDate, 'text-white'],
                  ['Return', form.returnDate, 'text-white'],
                  ['Duration', `${booking.totalDays || days} days`, 'text-white'],
                  ['Address', form.address, 'text-slate-300 text-xs'],
                  ['Contact', form.phone, 'text-slate-300'],
                  ['Payment', booking.paymentMethod || '—', 'text-sky-300'],
                  ['Total', `₹${Number(booking.totalPrice || total).toLocaleString('en-IN')}`, 'text-emerald-400 text-lg font-bold'],
                  ['Status', booking.paymentStatus === 'paid' ? '✅ Paid Online' : '💵 Pay at Pickup', ''],
                ].map(([label, val, cls]) => (
                  <div key={label} className="flex justify-between items-start gap-2">
                    <span className="text-slate-500 text-sm shrink-0">{label}</span>
                    <span className={`text-right ${cls || 'text-white text-sm'}`}>{val}</span>
                  </div>
                ))}
              </div>
              <button onClick={onClose} className="btn-primary w-full">Done</button>
            </div>
          )}

          {/* PROCESSING */}
          {step === 'paying' && (
            <div className="p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center mx-auto mb-4">
                <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
              </div>
              <p className="text-white font-semibold text-lg">Processing…</p>
              <p className="text-slate-500 text-sm mt-1">Please wait</p>
            </div>
          )}

          {/* PAYMENT CHOICE */}
          {step === 'payment' && (
            <>
              <div className="flex items-center justify-between p-5 border-b border-white/[0.08]">
                <div>
                  <h3 className="text-lg font-bold font-display text-white">Choose Payment</h3>
                  <p className="text-sm text-slate-400">{car.brand} {car.name} · {days}d · ₹{total.toLocaleString('en-IN')}</p>
                </div>
                <button onClick={() => setStep('form')} className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-all">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-5 space-y-3">
                <button onClick={handleCash}
                  className="w-full flex items-center gap-4 p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 transition-all group text-left">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center shrink-0">
                    <Banknote className="w-6 h-6 text-emerald-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-bold">Cash on Delivery</p>
                    <p className="text-xs text-slate-400">Pay ₹{total.toLocaleString('en-IN')} cash at pickup</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-emerald-400 group-hover:translate-x-1 transition-transform" />
                </button>
                <button onClick={handleRazorpay}
                  className="w-full flex items-center gap-4 p-4 rounded-xl border border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/20 transition-all group text-left">
                  <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center shrink-0">
                    <CreditCard className="w-6 h-6 text-indigo-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-bold">Pay Online</p>
                    <p className="text-xs text-slate-400">UPI, Card, Net Banking via Razorpay</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-indigo-400 group-hover:translate-x-1 transition-transform" />
                </button>
                <p className="text-center text-xs text-slate-600 pt-1">🔒 Secure · Free Cancellation</p>
              </div>
            </>
          )}

          {/* BOOKING FORM */}
          {step === 'form' && (
            <>
              <div className="flex items-center justify-between p-5 border-b border-white/[0.08]">
                <div>
                  <h3 className="text-lg font-bold font-display text-white">Book This Car</h3>
                  <p className="text-sm text-slate-400">{car.brand} {car.name}</p>
                </div>
                <button onClick={onClose} className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-all">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-5 space-y-4 max-h-[60vh] overflow-y-auto">
                {/* Dates */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />Pickup Date</label>
                    <input type="date" min={today} value={form.pickupDate}
                      onChange={e => set('pickupDate', e.target.value)} className="input-field text-sm" />
                  </div>
                  <div>
                    <label className="label flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />Return Date</label>
                    <input type="date" min={form.pickupDate || today} value={form.returnDate}
                      onChange={e => set('returnDate', e.target.value)} className="input-field text-sm" />
                  </div>
                </div>
                {/* Phone */}
                <div>
                  <label className="label flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-indigo-400" />Phone Number *</label>
                  <input type="tel" value={form.phone} onChange={e => set('phone', e.target.value)}
                    className="input-field text-sm" placeholder="+91 9876543210" required />
                </div>
                {/* Address */}
                <div>
                  <label className="label flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-indigo-400" />Pickup Address *</label>
                  <textarea value={form.address} onChange={e => set('address', e.target.value)}
                    rows={2} className="input-field text-sm resize-none"
                    placeholder="Enter your full pickup address..." required />
                </div>
                {/* Driver toggle */}
                <label className="flex items-center justify-between p-3.5 rounded-xl border border-white/[0.08] bg-white/[0.03] cursor-pointer hover:border-indigo-500/30 transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-500/15 flex items-center justify-center">
                      <Users className="w-4 h-4 text-indigo-400" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">Add Driver</p>
                      <p className="text-xs text-slate-500">+₹{Number(car.driverCharge || 500).toLocaleString('en-IN')}/day</p>
                    </div>
                  </div>
                  <div className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${form.withDriver ? 'bg-indigo-600' : 'bg-white/10'}`}
                    onClick={e => { e.preventDefault(); set('withDriver', !form.withDriver) }}>
                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-md transition-all ${form.withDriver ? 'left-6' : 'left-1'}`} />
                  </div>
                </label>
                {/* Price breakdown */}
                {days > 0 && (
                  <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4 space-y-2.5">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">Base ({days}d × ₹{Number(car.pricePerDay).toLocaleString('en-IN')})</span>
                      <span className="text-white font-medium">₹{basePrice.toLocaleString('en-IN')}</span>
                    </div>
                    {form.withDriver && (
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-400">Driver ({days}d × ₹{Number(car.driverCharge || 500).toLocaleString('en-IN')})</span>
                        <span className="text-white font-medium">₹{driverPrice.toLocaleString('en-IN')}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm pt-2 border-t border-white/[0.06]">
                      <span className="font-bold text-white">Total</span>
                      <span className="font-bold text-xl text-emerald-400">₹{total.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                )}
              </div>
              <div className="p-5 border-t border-white/[0.08]">
                <button onClick={() => validate() && setStep('payment')} disabled={days <= 0}
                  className="btn-primary w-full py-3.5 text-base disabled:opacity-40 disabled:cursor-not-allowed gap-2">
                  {days > 0 ? 'Choose Payment →' : 'Select dates to continue'}
                </button>
                <p className="text-center text-xs text-slate-600 mt-3">🔒 Cash or Online · Free cancellation</p>
              </div>
            </>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
