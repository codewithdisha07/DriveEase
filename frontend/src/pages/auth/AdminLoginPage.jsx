import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Shield, Mail, Lock, Eye, EyeOff, Car } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

export default function AdminLoginPage() {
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
      if (user.role !== 'admin') { toast.error('Access denied. Admin accounts only.'); return }
      toast.success(`Welcome back, ${user.name.split(' ')[0]}! 🛡️`)
      navigate('/admin')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex bg-dark-900">
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-dark-900">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(99,102,241,0.2),transparent_60%)]" />
        <div className="absolute top-1/4 right-1/3 w-80 h-80 bg-indigo-600/15 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/3 left-1/4 w-64 h-64 bg-violet-600/15 rounded-full blur-[80px]" />
        <div className="relative z-10 text-center p-12 max-w-md">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-700 flex items-center justify-center mx-auto mb-6 shadow-glow-md">
            <Shield className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl font-bold font-display text-white mb-3">Admin Portal</h2>
          <p className="text-slate-400 text-sm leading-relaxed mb-8">Secure management dashboard for DriveEase administrators only.</p>
          <div className="space-y-3 text-left">
            {['🚗 Manage full fleet & pricing','📊 Revenue & booking analytics','👥 User management & support','🔧 Maintenance scheduling'].map(f => (
              <div key={f} className="text-sm text-slate-400 bg-white/[0.04] border border-white/[0.06] rounded-xl px-4 py-2.5">{f}</div>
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
            <span className="text-xl font-bold font-display text-gradient">DriveEase Admin</span>
          </div>

          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/25 flex items-center justify-center">
              <Shield className="w-5 h-5 text-indigo-400" />
            </div>
            <h1 className="text-3xl font-bold font-display text-white">Admin Login</h1>
          </div>
          <p className="text-slate-500 mb-8 text-sm">Authorized administrators only</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label"><Mail className="w-3.5 h-3.5 inline mr-1.5 text-indigo-400" />Admin Email</label>
              <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                className="input-field" placeholder="admin@driveease.com" required />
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
              className="w-full py-3.5 text-base font-semibold rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:from-indigo-500 hover:to-violet-500 transition-all gap-2 flex items-center justify-center disabled:opacity-50">
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Shield className="w-5 h-5" />Access Dashboard</>}
            </button>
          </form>

          <div className="mt-6 p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
            <p className="text-xs font-bold text-indigo-300 mb-2">🔐 Demo Admin</p>
            <button onClick={() => setForm({ email: 'admin@carrental.com', password: 'Admin@123' })}
              className="w-full text-left px-3 py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.07] text-slate-400 hover:text-white transition-all text-xs">
              admin@carrental.com / Admin@123
            </button>
          </div>

          <div className="flex flex-col gap-2 mt-4 text-center text-sm text-slate-500">
            <p>New admin? <Link to="/admin/register" className="text-indigo-400 font-semibold hover:text-indigo-300">Create Admin Account</Link></p>
            <p>Not an admin? <Link to="/login" className="text-slate-400 hover:text-white">User Login</Link></p>
          </div>
        </div>
      </div>
    </div>
  )
}
