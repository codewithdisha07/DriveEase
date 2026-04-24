import { useState, useEffect } from 'react'
import { Star, Trash2, Search, X } from 'lucide-react'
import api from '../../utils/api'
import toast from 'react-hot-toast'

export default function AdminReviews() {
  const [reviews, setReviews]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [search, setSearch]     = useState('')
  const [deleting, setDeleting] = useState(null)

  useEffect(() => {
    api.get('/reviews/all').then(r => setReviews(r.data.data || [])).finally(() => setLoading(false))
  }, [])

  const handleDelete = async (id) => {
    if (!confirm('Delete this review?')) return
    setDeleting(id)
    try {
      await api.delete(`/reviews/${id}`)
      setReviews(prev => prev.filter(r => r.id !== id))
      toast.success('Review deleted')
    } catch { toast.error('Delete failed') }
    finally { setDeleting(null) }
  }

  const filtered = reviews.filter(r =>
    `${r.userName || r.user_name} ${r.comment || ''}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <div className="mb-6">
        <h1 className="page-header flex items-center gap-2"><Star className="w-6 h-6 text-amber-400" />Reviews</h1>
        <p className="text-slate-500 text-sm mt-1">{reviews.length} total reviews</p>
      </div>

      <div className="flex items-center gap-2.5 glass rounded-xl px-4 py-3 mb-5 max-w-sm">
        <Search className="w-4 h-4 text-slate-500 shrink-0" />
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search reviews…" className="flex-1 bg-transparent outline-none text-sm text-white placeholder-slate-500" />
        {search && <button onClick={() => setSearch('')}><X className="w-4 h-4 text-slate-500 hover:text-white" /></button>}
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.06] bg-white/[0.02]">
                {['Reviewer', 'Car', 'Rating', 'Comment', 'Date', 'Action'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(4)].map((_, i) => (
                  <tr key={i} className="border-b border-white/[0.04]">
                    {[...Array(6)].map((_, j) => <td key={j} className="px-5 py-4"><div className="shimmer h-4 rounded w-20" /></td>)}
                  </tr>
                ))
              ) : filtered.map(r => (
                <tr key={r.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                        {(r.userName || r.user_name || 'U')[0]}
                      </div>
                      <span className="text-slate-300 whitespace-nowrap">{r.userName || r.user_name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-slate-400 text-xs">Car #{r.carId || r.car_id}</td>
                  <td className="px-5 py-4">
                    <div className="flex gap-0.5">
                      {[1,2,3,4,5].map(i => (
                        <Star key={i} className={`w-3.5 h-3.5 ${i <= r.rating ? 'text-amber-400 fill-current' : 'text-slate-700'}`} />
                      ))}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-slate-400 max-w-xs">
                    <p className="truncate">{r.comment || '—'}</p>
                  </td>
                  <td className="px-5 py-4 text-slate-500 text-xs whitespace-nowrap">
                    {new Date(r.createdAt || r.created_at).toLocaleDateString('en-IN')}
                  </td>
                  <td className="px-5 py-4">
                    <button onClick={() => handleDelete(r.id)} disabled={deleting === r.id}
                      className="w-8 h-8 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 flex items-center justify-center transition-all disabled:opacity-40">
                      {deleting === r.id
                        ? <div className="w-3.5 h-3.5 border border-rose-400 border-t-transparent rounded-full animate-spin" />
                        : <Trash2 className="w-3.5 h-3.5" />
                      }
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && filtered.length === 0 && (
            <div className="text-center py-12 text-slate-600">No reviews found</div>
          )}
        </div>
      </div>
    </div>
  )
}
