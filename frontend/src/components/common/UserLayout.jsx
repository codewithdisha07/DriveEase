import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Home, Car, Calendar, Heart, User, LogOut, Menu, X, Phone, MapPin, ChevronDown, Shield, Star } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useWishlist } from '../../context/WishlistContext'
import { useCity } from '../../context/CityContext'
import toast from 'react-hot-toast'

const NAV_PUBLIC = [
  { to: '/',     icon: Home, label: 'Home' },
  { to: '/cars', icon: Car,  label: 'Browse Cars' },
]
const NAV_AUTH = [
  { to: '/bookings', icon: Calendar, label: 'My Bookings' },
  { to: '/wishlist', icon: Heart,    label: 'Wishlist'    },
  { to: '/profile',  icon: User,     label: 'Profile'     },
]

export default function UserLayout({ children }) {
  const { user, logout } = useAuth()
  const { wishlistIds } = useWishlist()
  const { cities, selectedCity, setSelectedCity } = useCity()
  const location = useLocation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [cityOpen, setCityOpen] = useState(false)

  const isActive = (to) => to === '/' ? location.pathname === '/' : location.pathname.startsWith(to)
  const close = () => setOpen(false)

  const handleLogout = async () => {
    await logout()
    toast.success('Logged out')
    navigate('/')
    close()
  }

  return (
    <div className="min-h-screen bg-dark-900 flex flex-col">

      {/* ── TOP NAVBAR (always visible) ── */}
      <header className="sticky top-0 z-40 bg-dark-900/95 backdrop-blur-2xl border-b border-white/[0.06]">
        <div className="flex items-center h-14 px-4 sm:px-6 gap-3">

          {/* Hamburger - 3 lines */}
          <button onClick={() => setOpen(true)}
            className="flex flex-col gap-1.5 w-9 h-9 items-center justify-center rounded-xl hover:bg-white/5 transition-all group shrink-0">
            <span className="w-5 h-0.5 bg-slate-400 group-hover:bg-white transition-colors rounded-full" />
            <span className="w-5 h-0.5 bg-slate-400 group-hover:bg-white transition-colors rounded-full" />
            <span className="w-5 h-0.5 bg-slate-400 group-hover:bg-white transition-colors rounded-full" />
          </button>

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-glow-sm">
              <Car className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold font-display text-gradient text-lg hidden sm:block">DriveEase</span>
          </Link>

          <div className="flex-1" />

          {/* Right icons */}
          <div className="flex items-center gap-2">
            {/* City pill */}
            <button onClick={() => navigate('/cars')}
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 text-xs text-slate-400 hover:text-white hover:border-white/20 transition-all">
              <MapPin className="w-3 h-3 text-indigo-400" />
              {selectedCity?.name || 'All Cities'}
            </button>

            {user ? (
              <>
                <Link to="/wishlist" className="relative w-9 h-9 rounded-xl border border-white/10 flex items-center justify-center text-slate-400 hover:text-rose-400 hover:border-rose-500/30 transition-all">
                  <Heart className="w-4 h-4" />
                  {wishlistIds.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 rounded-full text-[10px] font-bold text-white flex items-center justify-center">{wishlistIds.length}</span>
                  )}
                </Link>
                <button onClick={() => setOpen(true)}
                  className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-xl border border-white/10 hover:border-white/20 hover:bg-white/5 transition-all">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold">
                    {user.name?.[0]?.toUpperCase()}
                  </div>
                  <span className="text-sm font-medium text-slate-300 hidden sm:block max-w-[80px] truncate">{user.name?.split(' ')[0]}</span>
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="text-sm text-slate-400 hover:text-white font-medium px-3 py-1.5 rounded-lg hover:bg-white/5 transition-all">Sign In</Link>
                <Link to="/register" className="btn-primary text-sm py-2 px-4">Get Started</Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── SLIDE-IN SIDEBAR ── */}
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity duration-300 ${open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={close}
      />

      {/* Drawer */}
      <aside className={`fixed top-0 left-0 h-full w-72 z-50 flex flex-col bg-dark-800 border-r border-white/[0.08] shadow-2xl transition-transform duration-300 ease-out ${open ? 'translate-x-0' : '-translate-x-full'}`}>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
          <Link to="/" onClick={close} className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-glow-sm">
              <Car className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold font-display text-gradient">DriveEase</span>
          </Link>
          <button onClick={close} className="w-8 h-8 rounded-lg bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 flex items-center justify-center transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* User card */}
        {user && (
          <div className="px-4 py-3 border-b border-white/[0.06]">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.04] border border-white/[0.06]">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold shrink-0">
                {user.name?.[0]?.toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-white text-sm truncate">{user.name}</p>
                <p className="text-xs text-slate-500 truncate">{user.email}</p>
              </div>
            </div>
          </div>
        )}

        {/* City selector */}
        <div className="px-4 py-3 border-b border-white/[0.06]">
          <button onClick={() => setCityOpen(!cityOpen)}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-sm text-slate-300 hover:border-indigo-500/40 transition-all">
            <MapPin className="w-4 h-4 text-indigo-400 shrink-0" />
            <span className="flex-1 text-left truncate">{selectedCity?.name || 'All Cities'}</span>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform ${cityOpen ? 'rotate-180' : ''}`} />
          </button>
          {cityOpen && (
            <div className="mt-1 bg-dark-700 border border-white/[0.08] rounded-xl overflow-hidden max-h-44 overflow-y-auto scrollbar-hide">
              <button onClick={() => { setSelectedCity(null); setCityOpen(false) }}
                className="w-full text-left px-3 py-2 text-sm text-slate-400 hover:bg-white/5 hover:text-white transition-all">🌍 All Cities</button>
              {cities.map(c => (
                <button key={c.id} onClick={() => { setSelectedCity(c); setCityOpen(false) }}
                  className={`w-full text-left px-3 py-2 text-sm transition-all ${selectedCity?.id === c.id ? 'bg-indigo-500/20 text-indigo-300' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
                  📍 {c.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest px-3 pb-2">Navigation</p>
          {NAV_PUBLIC.map(({ to, icon: Icon, label }) => (
            <Link key={to} to={to} onClick={close}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${isActive(to) ? 'bg-gradient-to-r from-indigo-600/80 to-violet-600/80 text-white shadow-glow-sm' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
              <Icon className="w-[18px] h-[18px] shrink-0" />
              {label}
            </Link>
          ))}

          {user ? (
            <>
              <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest px-3 pb-2 pt-4">My Account</p>
              {NAV_AUTH.map(({ to, icon: Icon, label }) => (
                <Link key={to} to={to} onClick={close}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${isActive(to) ? 'bg-gradient-to-r from-indigo-600/80 to-violet-600/80 text-white shadow-glow-sm' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span className="flex-1">{label}</span>
                  {label === 'Wishlist' && wishlistIds.length > 0 && (
                    <span className="bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{wishlistIds.length}</span>
                  )}
                </Link>
              ))}
              {user.role === 'admin' && (
                <Link to="/admin" onClick={close}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-indigo-300 hover:bg-indigo-500/10 transition-all mt-1">
                  <Shield className="w-[18px] h-[18px] shrink-0" />Admin Panel
                </Link>
              )}
            </>
          ) : (
            <>
              <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest px-3 pb-2 pt-4">Account</p>
              <Link to="/login" onClick={close} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-400 hover:bg-white/5 hover:text-white transition-all">
                <User className="w-[18px] h-[18px]" />Sign In
              </Link>
              <Link to="/register" onClick={close} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-400 hover:bg-white/5 hover:text-white transition-all">
                <Star className="w-[18px] h-[18px]" />Create Account
              </Link>
            </>
          )}

          {/* Support */}
          <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest px-3 pb-2 pt-4">Support</p>
          <a href="tel:+918800001234"
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-400 hover:bg-white/5 hover:text-white transition-all">
            <Phone className="w-[18px] h-[18px] shrink-0 text-emerald-400" />
            <div>
              <p className="text-white text-xs font-semibold">24/7 Helpline</p>
              <p className="text-emerald-400 text-xs">+91 88000 01234</p>
            </div>
          </a>
        </nav>

        {/* Footer */}
        {user && (
          <div className="p-3 border-t border-white/[0.06]">
            <button onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-4 py-3 rounded-xl text-rose-400 hover:bg-rose-500/10 text-sm font-medium transition-all">
              <LogOut className="w-4 h-4" />Log Out
            </button>
          </div>
        )}
      </aside>

      {/* ── PAGE CONTENT ── */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] bg-dark-800/40 py-5 px-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
          <span>© 2025 DriveEase. All rights reserved.</span>
          <a href="tel:+918800001234" className="text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1.5">
            <Phone className="w-3 h-3" />+91 88000 01234 · 24/7 Support
          </a>
        </div>
      </footer>
    </div>
  )
}
