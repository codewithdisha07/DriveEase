import { useState } from 'react'
import { motion } from 'framer-motion'
import { User, Mail, Phone, MapPin, Save } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCity } from '../../context/CityContext'
import api from '../../utils/api'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { user, setUser } = useAuth()
  const { cities } = useCity()
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', cityId: user?.cityId || '' })
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await api.put('/auth/profile', form)
      setUser(res.data.data)
      toast.success('Profile updated!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed')
    } finally { setSaving(false) }
  }

  return (
    <div className="min-h-screen bg-dark-900 py-8 px-4 sm:px-6">
      <div className="max-w-xl mx-auto px-4">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/25 flex items-center justify-center">
            <User className="w-5 h-5 text-indigo-400" />
          </div>
          <h1 className="text-2xl font-bold font-display text-white">My Profile</h1>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="card p-6">
          {/* Avatar */}
          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-white/[0.06]">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white text-2xl font-bold shadow-glow-sm">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold font-display text-white">{user?.name}</h2>
              <p className="text-slate-500 text-sm">{user?.email}</p>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full mt-1 inline-block ${user?.role === 'admin' ? 'bg-indigo-500/20 text-indigo-300' : 'bg-white/[0.05] text-slate-400'}`}>
                {user?.role}
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label"><User className="w-3.5 h-3.5 inline mr-1.5 text-indigo-400" />Full Name</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="input-field" placeholder="Your name" required />
            </div>
            <div>
              <label className="label"><Mail className="w-3.5 h-3.5 inline mr-1.5 text-slate-500" />Email (read-only)</label>
              <input value={user?.email || ''} readOnly className="input-field opacity-50 cursor-not-allowed" />
            </div>
            <div>
              <label className="label"><Phone className="w-3.5 h-3.5 inline mr-1.5 text-indigo-400" />Phone Number</label>
              <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                className="input-field" placeholder="+91 9876543210" />
            </div>
            <div>
              <label className="label"><MapPin className="w-3.5 h-3.5 inline mr-1.5 text-indigo-400" />City</label>
              <select value={form.cityId} onChange={e => setForm(f => ({ ...f, cityId: e.target.value }))} className="input-field">
                <option value="" className="bg-dark-800">Select City</option>
                {cities.map(c => <option key={c.id} value={c.id} className="bg-dark-800">{c.name}</option>)}
              </select>
            </div>
            <button type="submit" disabled={saving} className="btn-primary w-full gap-2 py-3.5 disabled:opacity-50">
              {saving
                ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <Save className="w-5 h-5" />
              }
              Save Changes
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  )
}
