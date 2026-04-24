import { createContext, useContext, useState, useEffect } from 'react'
import api from '../utils/api'
import { useAuth } from './AuthContext'

const WishlistContext = createContext(null)

export function WishlistProvider({ children }) {
  const { user } = useAuth()
  const [wishlistIds, setWishlistIds]   = useState([])
  const [wishlistCars, setWishlistCars] = useState([])
  const [loading, setLoading]           = useState(false)

  const fetchWishlist = async () => {
    if (!user) { setWishlistIds([]); setWishlistCars([]); return }
    setLoading(true)
    try {
      const res = await api.get('/wishlist')
      const items = res.data.data || []
      setWishlistCars(items)
      setWishlistIds(items.map(i => i.id))
    } catch {
      setWishlistIds([])
      setWishlistCars([])
    } finally { setLoading(false) }
  }

  useEffect(() => { fetchWishlist() }, [user])

  const isInWishlist = (carId) => wishlistIds.includes(carId)

  const toggle = async (carId) => {
    if (isInWishlist(carId)) {
      await api.delete(`/wishlist/${carId}`)
      setWishlistIds(prev => prev.filter(id => id !== carId))
      setWishlistCars(prev => prev.filter(c => c.id !== carId))
      return false
    } else {
      await api.post('/wishlist', { carId })
      setWishlistIds(prev => [...prev, carId])
      return true
    }
  }

  return (
    <WishlistContext.Provider value={{ wishlistIds, wishlistCars, loading, fetchWishlist, isInWishlist, toggle }}>
      {children}
    </WishlistContext.Provider>
  )
}

export const useWishlist = () => useContext(WishlistContext)
