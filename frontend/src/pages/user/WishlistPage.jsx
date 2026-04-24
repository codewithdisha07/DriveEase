import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Heart, ArrowRight } from 'lucide-react'
import { useWishlist } from '../../context/WishlistContext'
import CarCard from '../../components/user/CarCard'

export default function WishlistPage() {
  const { wishlistCars, loading, fetchWishlist } = useWishlist()
  useEffect(() => { fetchWishlist() }, [])

  return (
    <div className="min-h-screen bg-dark-900 py-8 px-4 sm:px-6">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/25 flex items-center justify-center">
          <Heart className="w-5 h-5 text-rose-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold font-display text-white">My Wishlist</h1>
          <p className="text-sm text-slate-500">{wishlistCars?.length || 0} saved cars</p>
        </div>
      </div>
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {[...Array(3)].map((_, i) => <div key={i} className="card h-72 shimmer" />)}
        </div>
      ) : !wishlistCars?.length ? (
        <div className="text-center py-24 card p-10">
          <Heart className="w-16 h-16 text-slate-700 mx-auto mb-4" />
          <h3 className="text-xl font-bold font-display text-white mb-2">No saved cars</h3>
          <p className="text-slate-500 mb-6">Browse cars and tap ❤️ to save them here.</p>
          <Link to="/cars" className="btn-primary inline-flex gap-2">Browse Cars <ArrowRight className="w-4 h-4" /></Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {wishlistCars.map((car, i) => <CarCard key={car.id} car={car} index={i} />)}
        </div>
      )}
    </div>
  )
}
