import { useState, useEffect } from 'react'
import { Users, Search, X, Shield, User } from 'lucide-react'
import api from '../../utils/api'

export default function AdminUsers() {
  const [users, setUsers]   = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    api.get('/auth/users').then(r => setUsers(r.data.data || [])).finally(() => setLoading(false))
  }, [])

  const filtered = users.filter(u =>
    `${u.name} ${u.email} ${u.phone || ''}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <div className="mb-6">
        <h1 className="page-header flex items-center gap-2"><Users className="w-6 h-6 text-indigo-400" />Users</h1>
        <p className="text-slate-500 text-sm mt-1">{users.length} registered users</p>
      </div>

      <div className="flex items-center gap-2.5 glass rounded-xl px-4 py-3 mb-5 max-w-sm">
        <Search className="w-4 h-4 text-slate-500 shrink-0" />
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search users…" className="flex-1 bg-transparent outline-none text-sm text-white placeholder-slate-500" />
        {search && <button onClick={() => setSearch('')}><X className="w-4 h-4 text-slate-500 hover:text-white" /></button>}
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.06] bg-white/[0.02]">
                {['User', 'Email', 'Phone', 'City', 'Role', 'Joined'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="border-b border-white/[0.04]">
                    {[...Array(6)].map((_, j) => <td key={j} className="px-5 py-4"><div className="shimmer h-4 rounded w-24" /></td>)}
                  </tr>
                ))
              ) : filtered.map(u => (
                <tr key={u.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
                        {u.name?.[0]?.toUpperCase()}
                      </div>
                      <span className="font-semibold text-white">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-slate-400">{u.email}</td>
                  <td className="px-5 py-4 text-slate-400">{u.phone || '—'}</td>
                  <td className="px-5 py-4 text-slate-400">{u.cityName || '—'}</td>
                  <td className="px-5 py-4">
                    {u.role === 'admin'
                      ? <span className="badge-confirmed gap-1"><Shield className="w-3 h-3" />Admin</span>
                      : <span className="badge-cancelled gap-1"><User className="w-3 h-3" />User</span>
                    }
                  </td>
                  <td className="px-5 py-4 text-slate-500 text-xs">{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && filtered.length === 0 && (
            <div className="text-center py-12 text-slate-600">No users found</div>
          )}
        </div>
      </div>
    </div>
  )
}
