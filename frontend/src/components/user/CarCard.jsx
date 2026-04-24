import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, Star, MapPin, Users, Settings2, IndianRupee, Zap, Fuel } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useWishlist } from '../../context/WishlistContext'
import toast from 'react-hot-toast'

// Smart fallback images by fuel type & brand keyword
const CAR_IMAGES = {
  Electric:  'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=600&q=80',
  Hybrid:    'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?w=600&q=80',
  Diesel:    'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=600&q=80',
  Petrol:    'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600&q=80',
  CNG:       'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=600&q=80',
  default:   'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=600&q=80',
}

function getCarImage(car) {
  if (car.imageUrl && !car.imageUrl.includes('placeholder')) return car.imageUrl
  return CAR_IMAGES[car.fuelType] || CAR_IMAGES.default
}

const FUEL_COLORS = {
  Petrol:   { bg: 'bg-amber-500/15',   text: 'text-amber-400',   border: 'border-amber-500/20' },
  Diesel:   { bg: 'bg-blue-500/15',    text: 'text-blue-400',    border: 'border-blue-500/20' },
  Electric: { bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/20' },
  Hybrid:   { bg: 'bg-violet-500/15',  text: 'text-violet-400',  border: 'border-violet-500/20' },
  CNG:      { bg: 'bg-cyan-500/15',    text: 'text-cyan-400',    border: 'border-cyan-500/20' },
}

const STATUS = {
  available:   { label: 'Available', dot: 'bg-emerald-400', cls: 'badge-available' },
  booked:      { label: 'Booked',    dot: 'bg-amber-400',   cls: 'badge-booked' },
  maintenance: { label: 'Service',   dot: 'bg-rose-400',    cls: 'badge-maintenance' },
}

export default function CarCard({ car, index = 0 }) {
  const { user } = useAuth()
  const { isInWishlist, toggle } = useWishlist()
  const inWishlist = isInWishlist(car.id)
  const fuel = FUEL_COLORS[car.fuelType] || FUEL_COLORS.Petrol
  const status = STATUS[car.status] || STATUS.available
  const imgSrc = getCarImage(car)

  const handleWishlist = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!user) { toast.error('Please log in to save cars'); return }
    const added = await toggle(car.id)
    toast.success(added ? '❤️ Added to wishlist' : 'Removed from wishlist')
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ delay: index * 0.07, duration: 0.45 }}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      className="group card-hover cursor-pointer"
    >
      <Link to={`/cars/${car.id}`}>
        {/* Image */}
        <div className="relative overflow-hidden h-48 bg-gradient-to-br from-dark-600 to-dark-700">
          <img
            src={imgSrc}
            alt={`${car.brand} ${car.name}`}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
            onError={(e) => { e.target.src = CAR_IMAGES[car.fuelType] || CAR_IMAGES.default }}
          />
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

          {/* Status Badge */}
          <div className="absolute top-3 left-3">
            <span className={status.cls}>
              <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
              {status.label}
            </span>
          </div>

          {/* Wishlist Button */}
          <button onClick={handleWishlist}
            className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-lg backdrop-blur-sm ${
              inWishlist
                ? 'bg-rose-500 text-white border border-rose-400/30'
                : 'bg-black/40 text-slate-300 border border-white/10 hover:bg-rose-500/80 hover:text-white hover:border-rose-400/30'
            }`}>
            <Heart className={`w-4 h-4 ${inWishlist ? 'fill-current' : ''}`} />
          </button>

          {/* Fuel Type Badge */}
          <div className="absolute bottom-3 left-3">
            <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full border ${fuel.bg} ${fuel.text} ${fuel.border} backdrop-blur-sm`}>
              {car.fuelType === 'Electric' ? <Zap className="w-3 h-3" /> : <Fuel className="w-3 h-3" />}
              {car.fuelType}
            </span>
          </div>

          {/* Year tag */}
          {car.modelYear && (
            <div className="absolute bottom-3 right-3">
              <span className="text-xs font-semibold text-white/70 bg-black/40 backdrop-blur-sm border border-white/10 px-2 py-1 rounded-full">
                {car.modelYear}
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="min-w-0">
              <p className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-0.5">{car.brand}</p>
              <h3 className="font-bold text-white text-lg leading-tight font-display truncate">{car.name}</h3>
            </div>
            <div className="text-right shrink-0">
              <div className="flex items-center gap-0.5 justify-end">
                <IndianRupee className="w-4 h-4 text-white" />
                <span className="text-xl font-bold text-white">{Number(car.pricePerDay || 0).toLocaleString('en-IN')}</span>
              </div>
              <p className="text-xs text-slate-500">per day</p>
            </div>
          </div>

          {/* Rating */}
          {Number(car.totalReviews) > 0 && (
            <div className="flex items-center gap-1.5 mb-3">
              <div className="flex">
                {[1,2,3,4,5].map(i => (
                  <Star key={i} className={`w-3.5 h-3.5 ${i <= Math.round(Number(car.avgRating)) ? 'text-amber-400 fill-current' : 'text-slate-700'}`} />
                ))}
              </div>
              <span className="text-xs font-semibold text-slate-300">{Number(car.avgRating).toFixed(1)}</span>
              <span className="text-xs text-slate-600">({car.totalReviews})</span>
            </div>
          )}

          {/* Specs */}
          <div className="flex items-center gap-3 text-xs text-slate-500 pt-3 border-t border-white/[0.06]">
            <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5 text-slate-600" />{car.seats}</span>
            <span className="flex items-center gap-1"><Settings2 className="w-3.5 h-3.5 text-slate-600" />{car.transmission}</span>
            {car.cityName && (
              <span className="flex items-center gap-1 ml-auto text-slate-600">
                <MapPin className="w-3.5 h-3.5" />{car.cityName}
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
