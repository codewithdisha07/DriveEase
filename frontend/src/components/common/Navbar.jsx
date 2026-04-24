import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Car, Heart, User, LogOut, Menu, X, MapPin, ChevronDown, Calendar, Shield, Zap } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCity } from '../../context/CityContext'
import { useWishlist } from '../../context/WishlistContext'
import toast from 'react-hot-toast'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { cities, selectedCity, setSelectedCity } = useCity()
  const { wishlistIds } = useWishlist()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [cityOpen, setCityOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const cityRef = useRef(null)
  const profileRef = useRef(null)

  useEffect(() => {
    const h = (e) => {
      if (cityRef.current && !cityRef.current.contains(e.target)) setCityOpen(false)
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false)
    }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  useEffect(() => { setMobileOpen(false) }, [location.pathname])

  const handleLogout = async () => {
    await logout()
    toast.success('Logged out successfully')
    navigate('/')
  }

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/cars', label: 'Browse Cars' },
  ]

  const isActive = (to) => to === '/' ? location.pathname === '/' : location.pathname.startsWith(to)

  return (
    <nav className="sticky top-0 z-50 bg-dark-900/80 backdrop-blur-2xl border-b border-white/[0.06] shadow-[0_1px_0_rgba(255,255,255,0.04)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-glow-sm">
              <Car className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold font-display text-gradient hidden sm:block">DriveEase</span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive(link.to)
                    ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}>
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-2">
            {/* City Selector */}
            <div ref={cityRef} className="relative hidden md:block">
              <button onClick={() => setCityOpen(!cityOpen)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/10 text-sm font-medium text-slate-400 hover:text-white hover:border-white/20 hover:bg-white/5 transition-all">
                <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                <span className="max-w-[80px] truncate">{selectedCity?.name || 'All Cities'}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${cityOpen ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {cityOpen && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
                    className="absolute right-0 top-full mt-2 w-52 glass-dark rounded-xl shadow-glass overflow-hidden z-50">
                    <div className="p-2 max-h-64 overflow-y-auto scrollbar-hide">
                      <button onClick={() => { setSelectedCity(null); setCityOpen(false) }}
                        className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-white/5 hover:text-white transition-all">
                        🌍 All Cities
                      </button>
                      {cities.map(c => (
                        <button key={c.id} onClick={() => { setSelectedCity(c); setCityOpen(false) }}
                          className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                            selectedCity?.id === c.id ? 'bg-indigo-500/20 text-indigo-300' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                          }`}>
                          📍 {c.name}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {user ? (
              <>
                {/* Wishlist */}
                <Link to="/wishlist"
                  className="relative w-9 h-9 rounded-lg border border-white/10 flex items-center justify-center text-slate-400 hover:text-rose-400 hover:border-rose-500/30 hover:bg-rose-500/10 transition-all">
                  <Heart className="w-4.5 h-4.5" size={18} />
                  {wishlistIds.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 rounded-full text-white text-[10px] font-bold flex items-center justify-center">
                      {wishlistIds.length}
                    </span>
                  )}
                </Link>

                {/* Profile Dropdown */}
                <div ref={profileRef} className="relative">
                  <button onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-xl border border-white/10 hover:border-white/20 hover:bg-white/5 transition-all">
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold">
                      {user.name?.[0]?.toUpperCase()}
                    </div>
                    <span className="text-sm font-medium text-slate-300 hidden sm:block max-w-[80px] truncate">{user.name?.split(' ')[0]}</span>
                    <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
                        className="absolute right-0 top-full mt-2 w-52 glass-dark rounded-xl shadow-glass overflow-hidden z-50">
                        <div className="p-3 border-b border-white/[0.06]">
                          <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                          <p className="text-xs text-slate-500 truncate">{user.email}</p>
                        </div>
                        <div className="p-2 space-y-0.5">
                          <Link to="/profile" onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-slate-300 hover:bg-white/5 hover:text-white transition-all">
                            <User className="w-4 h-4" />Profile
                          </Link>
                          <Link to="/bookings" onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-slate-300 hover:bg-white/5 hover:text-white transition-all">
                            <Calendar className="w-4 h-4" />My Bookings
                          </Link>
                          {user.role === 'admin' && (
                            <Link to="/admin" onClick={() => setProfileOpen(false)}
                              className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-indigo-300 hover:bg-indigo-500/10 transition-all">
                              <Shield className="w-4 h-4" />Admin Panel
                            </Link>
                          )}
                          <button onClick={handleLogout}
                            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-rose-400 hover:bg-rose-500/10 transition-all">
                            <LogOut className="w-4 h-4" />Log Out
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link to="/login" className="btn-ghost text-sm py-2">Sign In</Link>
                <Link to="/register" className="btn-primary text-sm py-2 px-4">Get Started</Link>
              </div>
            )}

            {/* Mobile Hamburger */}
            <button onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden w-9 h-9 rounded-lg border border-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-all">
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="md:hidden border-t border-white/[0.06] overflow-hidden bg-dark-800/95 backdrop-blur-2xl">
            <div className="px-4 py-4 space-y-1">
              {navLinks.map(l => (
                <Link key={l.to} to={l.to}
                  className={`flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    isActive(l.to) ? 'bg-indigo-500/15 text-indigo-300' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}>
                  {l.label}
                </Link>
              ))}
              {user ? (
                <>
                  <Link to="/bookings" className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm text-slate-300 hover:bg-white/5 hover:text-white transition-all">
                    <Calendar className="w-4 h-4" />My Bookings
                  </Link>
                  <Link to="/wishlist" className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm text-slate-300 hover:bg-white/5 hover:text-white transition-all">
                    <Heart className="w-4 h-4" />Wishlist {wishlistIds.length > 0 && `(${wishlistIds.length})`}
                  </Link>
                  <Link to="/profile" className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm text-slate-300 hover:bg-white/5 hover:text-white transition-all">
                    <User className="w-4 h-4" />Profile
                  </Link>
                  {user.role === 'admin' && (
                    <Link to="/admin" className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm text-indigo-300 hover:bg-indigo-500/10 transition-all">
                      <Shield className="w-4 h-4" />Admin Panel
                    </Link>
                  )}
                  <button onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-3 rounded-xl text-sm text-rose-400 hover:bg-rose-500/10 transition-all">
                    <LogOut className="w-4 h-4" />Log Out
                  </button>
                </>
              ) : (
                <div className="flex flex-col gap-2 pt-2">
                  <Link to="/login" className="btn-secondary text-center py-3">Sign In</Link>
                  <Link to="/register" className="btn-primary text-center py-3">Get Started</Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
