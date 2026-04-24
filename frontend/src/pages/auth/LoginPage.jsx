import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Car, Mail, Lock, Eye, EyeOff, ArrowRight, Sparkles, Shield } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const user = await login(form.email, form.password)
      if (user.role === 'admin') {
        toast.success(`Welcome Admin! Redirecting to dashboard...`)
        navigate('/admin')
      } else {
        toast.success(`Welcome back, ${user.name.split(' ')[0]}! 👋`)
        navigate('/')
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex bg-dark-900">
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 via-violet-900/30 to-dark-900" />
        <img src="https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=900&q=85"
          alt="Car" className="absolute inset-0 w-full h-full object-cover opacity-10" />
        <div className="absolute top-1/4 left-1/3 w-72 h-72 bg-indigo-600/20 rounded-full blur-[80px]" />
        <div className="absolute bottom-1/4 right-1/4 w-56 h-56 bg-violet-600/20 rounded-full blur-[60px]" />
        <div className="relative z-10 text-center p-12 max-w-md">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center mx-auto mb-6 shadow-glow-md">
            <Car className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-3xl font-bold font-display text-white mb-3">DriveEase</h2>
          <p className="text-slate-400 mb-8 text-sm leading-relaxed">India's #1 premium car rental. 500+ cars, 50+ cities, instant booking.</p>
          <div className="space-y-3 text-left">
            {['✅ Cash & Razorpay payments', '📧 Instant booking confirmation', '🔄 Free cancellation & refunds', '🚗 500+ premium cars'].map(f => (
              <div key={f} className="flex items-center gap-3 text-sm text-slate-400 bg-white/[0.04] border border-white/[0.06] rounded-xl px-4 py-2.5">{f}</div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-glow-sm">
              <Car className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold font-display text-gradient">DriveEase</span>
          </div>

          <h1 className="text-3xl font-bold font-display text-white mb-1">Welcome back</h1>
          <p className="text-slate-500 mb-8 text-sm">Sign in to your account to continue</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label"><Mail className="w-3.5 h-3.5 inline mr-1.5 text-indigo-400" />Email</label>
              <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                className="input-field" placeholder="you@example.com" required />
            </div>
            <div>
              <label className="label"><Lock className="w-3.5 h-3.5 inline mr-1.5 text-indigo-400" />Password</label>
              <div className="relative">
                <input type={showPwd ? 'text' : 'password'} value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  className="input-field pr-11" placeholder="••••••••" required />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                  {showPwd ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="btn-primary w-full py-3.5 text-base gap-2 disabled:opacity-50">
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><ArrowRight className="w-5 h-5" />Sign In</>}
            </button>
          </form>

          <div className="mt-6 p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
            <p className="text-xs font-bold text-indigo-300 mb-2 flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5" />Demo Credentials</p>
            <div className="space-y-1.5 text-xs">
              <button onClick={() => setForm({ email: 'rahul@example.com', password: 'User@123' })}
                className="w-full text-left px-3 py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.07] text-slate-400 hover:text-white transition-all">
                👤 User: rahul@example.com / User@123
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-3 mt-4">
            <p className="text-center text-sm text-slate-500">
              Don't have an account?{' '}
              <Link to="/register" className="text-indigo-400 font-semibold hover:text-indigo-300 transition-colors">Sign up free</Link>
            </p>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-white/[0.06]" />
              <span className="text-xs text-slate-600">or</span>
              <div className="flex-1 h-px bg-white/[0.06]" />
            </div>
            <Link to="/admin/login"
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-indigo-500/25 bg-indigo-500/10 text-indigo-300 text-sm font-medium hover:bg-indigo-500/20 transition-all">
              <Shield className="w-4 h-4" />Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
