import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Car, Mail, Lock, Eye, EyeOff, User, Phone, MapPin, ArrowRight } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCity } from '../../context/CityContext'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const { register } = useAuth()
  const { cities } = useCity()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', cityId: '' })
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return }
    setLoading(true)
    try {
      await register(form)
      toast.success('Account created! Welcome 🎉')
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex bg-dark-900">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-900/40 via-indigo-900/30 to-dark-900" />
        <img src="https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=900&q=85"
          alt="Electric Car" className="absolute inset-0 w-full h-full object-cover opacity-10" />
        <div className="absolute top-1/3 right-1/4 w-72 h-72 bg-violet-600/20 rounded-full blur-[80px]" />
        <div className="absolute bottom-1/3 left-1/4 w-56 h-56 bg-indigo-600/20 rounded-full blur-[60px]" />
        <div className="relative z-10 text-center p-12 max-w-sm">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center mx-auto mb-6 shadow-glow-md">
            <Car className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-3xl font-bold font-display text-white mb-3">Join DriveEase</h2>
          <p className="text-slate-400 text-sm leading-relaxed">Create your account and start driving premium cars across India today.</p>
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-10 overflow-y-auto">
        <div className="w-full max-w-md py-8">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-glow-sm">
              <Car className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold font-display text-gradient">DriveEase</span>
          </div>

          <h1 className="text-3xl font-bold font-display text-white mb-1">Create account</h1>
          <p className="text-slate-500 mb-8 text-sm">Join thousands of happy drivers across India</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label"><User className="w-3.5 h-3.5 inline mr-1.5 text-indigo-400" />Full Name</label>
              <input type="text" value={form.name} onChange={e => set('name', e.target.value)}
                className="input-field" placeholder="Rahul Sharma" required />
            </div>
            <div>
              <label className="label"><Mail className="w-3.5 h-3.5 inline mr-1.5 text-indigo-400" />Email Address</label>
              <input type="email" value={form.email} onChange={e => set('email', e.target.value)}
                className="input-field" placeholder="you@example.com" required />
            </div>
            <div>
              <label className="label"><Lock className="w-3.5 h-3.5 inline mr-1.5 text-indigo-400" />Password</label>
              <div className="relative">
                <input type={showPwd ? 'text' : 'password'} value={form.password}
                  onChange={e => set('password', e.target.value)}
                  className="input-field pr-11" placeholder="Minimum 6 characters" required />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                  {showPwd ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label"><Phone className="w-3.5 h-3.5 inline mr-1.5 text-indigo-400" />Phone</label>
                <input type="tel" value={form.phone} onChange={e => set('phone', e.target.value)}
                  className="input-field" placeholder="+91 9876543210" />
              </div>
              <div>
                <label className="label"><MapPin className="w-3.5 h-3.5 inline mr-1.5 text-indigo-400" />City</label>
                <select value={form.cityId} onChange={e => set('cityId', e.target.value)} className="input-field text-sm">
                  <option value="" className="bg-dark-800">Select City</option>
                  {cities.map(c => <option key={c.id} value={c.id} className="bg-dark-800">{c.name}</option>)}
                </select>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full py-3.5 text-base gap-2 disabled:opacity-50 mt-2">
              {loading
                ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <><ArrowRight className="w-5 h-5" />Create Account</>
              }
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-400 font-semibold hover:text-indigo-300 transition-colors">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
