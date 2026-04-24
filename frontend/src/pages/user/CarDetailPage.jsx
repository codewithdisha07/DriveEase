import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Star, MapPin, Fuel, Users, Settings2, Shield, Heart, Calendar, ChevronLeft, Send, Zap, CheckCircle, IndianRupee } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useWishlist } from '../../context/WishlistContext'
import api from '../../utils/api'
import BookingModal from '../../components/user/BookingModal'
import toast from 'react-hot-toast'

const CAR_IMAGES = {
  Electric: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=900&q=85',
  Hybrid:   'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?w=900&q=85',
  Diesel:   'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=900&q=85',
  default:  'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=900&q=85',
}

export default function CarDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { isInWishlist, toggle } = useWishlist()
  const navigate = useNavigate()
  const [car, setCar] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [showBooking, setShowBooking] = useState(false)
  const [review, setReview] = useState({ rating: 5, comment: '' })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    // ✅ Fixed: was `/reviews/${id}` — now correctly uses query param
    Promise.all([api.get(`/cars/${id}`), api.get(`/reviews?carId=${id}`)])
      .then(([carRes, revRes]) => {
        setCar(carRes.data.data)
        setReviews(revRes.data.data || [])
      })
      .catch(() => navigate('/cars'))
      .finally(() => setLoading(false))
  }, [id])

  const handleWishlist = async () => {
    if (!user) { toast.error('Please log in first'); return }
    const added = await toggle(car.id)
    toast.success(added ? '❤️ Added to wishlist' : 'Removed from wishlist')
  }

  const submitReview = async (e) => {
    e.preventDefault()
    if (!user) { toast.error('Please log in to review'); return }
    if (!review.comment.trim()) { toast.error('Please write a comment'); return }
    setSubmitting(true)
    try {
      const res = await api.post('/reviews', { carId: car.id, rating: review.rating, comment: review.comment })
      setReviews(prev => [{ ...res.data.data, userName: user.name }, ...prev])
      setCar(c => ({
        ...c,
        avgRating: ((c.avgRating * c.totalReviews + review.rating) / (c.totalReviews + 1)),
        totalReviews: c.totalReviews + 1,
      }))
      setReview({ rating: 5, comment: '' })
      toast.success('Review submitted!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error submitting review')
    } finally { setSubmitting(false) }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-dark-900">
      <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
    </div>
  )
  if (!car) return null

  const inWishlist = isInWishlist(car.id)
  const features = car.features ? car.features.split(',').map(f => f.trim()) : []
  const imgSrc = car.imageUrl || CAR_IMAGES[car.fuelType] || CAR_IMAGES.default
  const isAvailable = car.status === 'available'

  const statusCls = {
    available:   'badge-available',
    booked:      'badge-booked',
    maintenance: 'badge-maintenance',
  }

  return (
    <div className="min-h-screen bg-dark-900">
      {/* Back Bar */}
      <div className="border-b border-white/[0.06] bg-dark-800/50 backdrop-blur-xl py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm font-medium">
            <ChevronLeft className="w-4 h-4" /> Back to Cars
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Left */}
          <div className="lg:col-span-3 space-y-6">
            {/* Hero Image */}
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="card overflow-hidden">
              <div className="relative h-72 md:h-[420px]">
                <img src={imgSrc} alt={car.name} className="w-full h-full object-cover"
                  onError={e => { e.target.src = CAR_IMAGES.default }} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                <div className="absolute top-4 left-4 flex gap-2">
                  <span className={statusCls[car.status] || 'badge-available'}>
                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                    {car.status?.charAt(0).toUpperCase() + car.status?.slice(1)}
                  </span>
                  {car.fuelType === 'Electric' && (
                    <span className="badge-available"><Zap className="w-3 h-3" />EV</span>
                  )}
                </div>
                <button onClick={handleWishlist}
                  className={`absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-all backdrop-blur-sm ${
                    inWishlist ? 'bg-rose-500 text-white' : 'bg-black/50 text-slate-300 border border-white/10 hover:bg-rose-500/80 hover:text-white'
                  }`}>
                  <Heart className={`w-5 h-5 ${inWishlist ? 'fill-current' : ''}`} />
                </button>
                <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
                  <div>
                    <p className="text-xs font-bold text-indigo-300 uppercase tracking-widest">{car.brand}</p>
                    <h1 className="text-2xl font-bold font-display text-white">{car.name}</h1>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 justify-end">
                      <IndianRupee className="w-5 h-5 text-white" />
                      <span className="text-3xl font-bold text-white">{Number(car.pricePerDay || 0).toLocaleString('en-IN')}</span>
                    </div>
                    <p className="text-xs text-slate-300">per day</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Specs Grid */}
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="card p-5">
              <h3 className="font-bold text-white font-display mb-4 text-lg">Specifications</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Fuel',         val: car.fuelType,     icon: car.fuelType === 'Electric' ? '⚡' : '⛽' },
                  { label: 'Transmission', val: car.transmission, icon: '⚙️' },
                  { label: 'Seats',        val: `${car.seats} Persons`, icon: '👥' },
                  { label: 'Year',         val: car.modelYear || 'N/A', icon: '📅' },
                  { label: 'City',         val: car.cityName || 'N/A', icon: '📍' },
                  { label: 'Driver',       val: `₹${Number(car.driverCharge || 500).toLocaleString('en-IN')}/day`, icon: '🚗' },
                  { label: 'Rating',       val: car.totalReviews > 0 ? `${Number(car.avgRating).toFixed(1)}★ (${car.totalReviews})` : 'No reviews yet', icon: '⭐' },
                  { label: 'Status',       val: car.status?.charAt(0).toUpperCase() + car.status?.slice(1), icon: car.status==='available' ? '✅' : car.status==='booked' ? '🔴' : '🔧' },
                  { label: 'Insurance',     val: 'Fully Covered', icon: '🛡️' },
                  { label: 'GPS Tracking',  val: 'Included', icon: '📡' },
                ].map(({ label, val, icon }) => (
                  <div key={label} className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-3 text-center">
                    <p className="text-xl mb-1">{icon}</p>
                    <p className="text-xs text-slate-500 mb-0.5">{label}</p>
                    <p className="text-sm font-semibold text-white">{val}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Description */}
            {car.description && (
              <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.15 }} className="card p-5">
                <h3 className="font-bold text-white font-display mb-3">About This Car</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{car.description}</p>
              </motion.div>
            )}

            {/* Features */}
            {features.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="card p-5">
                <h3 className="font-bold text-white font-display mb-4">Features & Amenities</h3>
                <div className="flex flex-wrap gap-2">
                  {features.map((f, i) => (
                    <span key={i} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-medium">
                      <CheckCircle className="w-3 h-3" />{f}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Reviews */}
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.25 }} className="card p-5">
              <h3 className="font-bold text-white font-display mb-5 text-lg">
                Reviews {reviews.length > 0 && <span className="text-slate-500 text-base font-normal">({reviews.length})</span>}
              </h3>

              {/* Write Review */}
              {user && (
                <form onSubmit={submitReview} className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4 mb-6">
                  <p className="text-sm font-semibold text-white mb-3">Write a Review</p>
                  <div className="flex gap-1 mb-3">
                    {[1,2,3,4,5].map(i => (
                      <button key={i} type="button" onClick={() => setReview(r => ({ ...r, rating: i }))}>
                        <Star className={`w-6 h-6 transition-colors ${i <= review.rating ? 'text-amber-400 fill-current' : 'text-slate-700 hover:text-amber-400'}`} />
                      </button>
                    ))}
                  </div>
                  <textarea value={review.comment} onChange={e => setReview(r => ({ ...r, comment: e.target.value }))}
                    placeholder="Share your experience with this car…"
                    rows={3} className="input-field text-sm resize-none mb-3" />
                  <button type="submit" disabled={submitting} className="btn-primary gap-2 py-2 text-sm disabled:opacity-50">
                    {submitting ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Send className="w-4 h-4" />}
                    Submit Review
                  </button>
                </form>
              )}

              {/* Review List */}
              {reviews.length === 0 ? (
                <div className="text-center py-8">
                  <Star className="w-10 h-10 text-slate-700 mx-auto mb-2" />
                  <p className="text-slate-500 text-sm">No reviews yet. Be the first!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {reviews.map((r, i) => (
                    <motion.div key={r.id || i} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                      className="border-b border-white/[0.06] pb-4 last:border-0 last:pb-0">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold">
                            {(r.userName || r.user_name || 'U')[0]}
                          </div>
                          <span className="text-sm font-semibold text-white">{r.userName || r.user_name}</span>
                        </div>
                        <div className="flex gap-0.5">
                          {[1,2,3,4,5].map(s => (
                            <Star key={s} className={`w-3.5 h-3.5 ${s <= r.rating ? 'text-amber-400 fill-current' : 'text-slate-700'}`} />
                          ))}
                        </div>
                      </div>
                      {r.comment && <p className="text-sm text-slate-400 leading-relaxed pl-10">{r.comment}</p>}
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>

          {/* Right: Booking Sidebar */}
          <div className="lg:col-span-2">
            <div className="sticky top-24">
              <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="card p-5">
                <div className="text-center mb-5">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <IndianRupee className="w-5 h-5 text-white" />
                    <span className="text-3xl font-bold text-white font-display">{Number(car.pricePerDay || 0).toLocaleString('en-IN')}</span>
                  </div>
                  <p className="text-sm text-slate-500">per day • + taxes</p>
                </div>

                {car.totalReviews > 0 && (
                  <div className="flex items-center justify-center gap-1.5 mb-5 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                    <div className="flex">
                      {[1,2,3,4,5].map(i => (
                        <Star key={i} className={`w-4 h-4 ${i <= Math.round(car.avgRating) ? 'text-amber-400 fill-current' : 'text-slate-700'}`} />
                      ))}
                    </div>
                    <span className="text-sm font-bold text-amber-400">{Number(car.avgRating).toFixed(1)}</span>
                    <span className="text-xs text-slate-500">({car.totalReviews} reviews)</span>
                  </div>
                )}

                <div className="space-y-2.5 mb-5">
                  {[
                    ['🚗', 'Car',         `${car.brand} ${car.name}`],
                    ['⛽', 'Fuel',        car.fuelType],
                    ['⚙️', 'Transmission', car.transmission],
                    ['👥', 'Capacity',    `${car.seats} Persons`],
                    ['📍', 'Location',    car.cityName || 'N/A'],
                    ['🚗', 'Driver add-on', `₹${Number(car.driverCharge || 500).toLocaleString('en-IN')}/day`],
                  ].map(([icon, label, val]) => (
                    <div key={label} className="flex justify-between text-sm">
                      <span className="text-slate-500">{icon} {label}</span>
                      <span className="text-white font-medium text-right">{val}</span>
                    </div>
                  ))}
                </div>

                {isAvailable ? (
                  <button onClick={() => {
                    if (!user) { toast.error('Please log in to book'); return }
                    setShowBooking(true)
                  }}
                    className="btn-primary w-full py-4 text-base gap-2">
                    <Calendar className="w-5 h-5" />
                    Book Now
                  </button>
                ) : (
                  <button disabled className="w-full py-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-slate-500 font-semibold cursor-not-allowed">
                    Currently {car.status === 'booked' ? 'Booked' : 'In Service'}
                  </button>
                )}

                <p className="text-center text-xs text-slate-600 mt-3">
                  🔒 Razorpay secured · Free cancellation
                </p>
              </motion.div>

              {/* Security Badges */}
              <div className="grid grid-cols-2 gap-3 mt-4">
                {[
                  { icon: Shield, label: 'Insured',         sub: 'Full coverage' },
                  { icon: Calendar, label: 'Free Cancel', sub: 'Any time' },
                ].map(({ icon: Icon, label, sub }) => (
                  <div key={label} className="card p-3 text-center">
                    <Icon className="w-5 h-5 text-indigo-400 mx-auto mb-1" />
                    <p className="text-xs font-semibold text-white">{label}</p>
                    <p className="text-xs text-slate-500">{sub}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {showBooking && <BookingModal car={car} onClose={() => setShowBooking(false)} />}
    </div>
  )
}
