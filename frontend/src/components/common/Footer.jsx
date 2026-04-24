import { Link } from 'react-router-dom'
import { Car, Github, Twitter, Instagram, Mail, Phone, MapPin } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.06] bg-dark-800/60 backdrop-blur-xl mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-glow-sm">
                <Car className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold font-display text-gradient">DriveEase</span>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed mb-4">
              India's premium car rental platform. Transparent pricing, instant booking, zero hassle.
            </p>
            <div className="flex gap-3">
              {[Twitter, Instagram, Github].map((Icon, i) => (
                <a key={i} href="#" className="w-8 h-8 rounded-lg border border-white/10 flex items-center justify-center text-slate-500 hover:text-white hover:border-indigo-500/40 hover:bg-indigo-500/10 transition-all">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Quick Links</h4>
            <ul className="space-y-2.5">
              {[['/', 'Home'], ['/cars', 'Browse Cars'], ['/bookings', 'My Bookings'], ['/wishlist', 'Wishlist']].map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className="text-sm text-slate-500 hover:text-indigo-400 transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Car Types */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Car Types</h4>
            <ul className="space-y-2.5">
              {['SUV', 'Sedan', 'Electric', 'Luxury', 'Hatchback', 'MPV'].map(t => (
                <li key={t}>
                  <Link to={`/cars?search=${t}`} className="text-sm text-slate-500 hover:text-indigo-400 transition-colors">{t}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Contact</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5 text-sm text-slate-500">
                <Mail className="w-4 h-4 mt-0.5 text-indigo-400 shrink-0" />
                <span>support@driveease.in</span>
              </li>
              <li className="flex items-start gap-2.5 text-sm text-slate-500">
                <Phone className="w-4 h-4 mt-0.5 text-indigo-400 shrink-0" />
                <span>+91 1800-DRIVE-EASE</span>
              </li>
              <li className="flex items-start gap-2.5 text-sm text-slate-500">
                <MapPin className="w-4 h-4 mt-0.5 text-indigo-400 shrink-0" />
                <span>Mumbai, India — 50+ cities</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/[0.05] flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-600">© 2024 DriveEase. All rights reserved.</p>
          <p className="text-xs text-slate-600">Built with ❤️ in India</p>
        </div>
      </div>
    </footer>
  )
}
