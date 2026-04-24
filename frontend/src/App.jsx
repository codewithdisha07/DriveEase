import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { CityProvider } from './context/CityContext'
import { WishlistProvider } from './context/WishlistContext'
import LoginPage from './pages/auth/LoginPage'
import AdminLoginPage from './pages/auth/AdminLoginPage'
import AdminRegisterPage from './pages/auth/AdminRegisterPage'
import RegisterPage from './pages/auth/RegisterPage'
import HomePage from './pages/user/HomePage'
import CarsPage from './pages/user/CarsPage'
import CarDetailPage from './pages/user/CarDetailPage'
import BookingsPage from './pages/user/BookingsPage'
import WishlistPage from './pages/user/WishlistPage'
import ProfilePage from './pages/user/ProfilePage'
import UserLayout from './components/common/UserLayout'
import AdminLayout from './components/admin/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminCars from './pages/admin/AdminCars'
import AdminBookings from './pages/admin/AdminBookings'
import AdminUsers from './pages/admin/AdminUsers'
import AdminReviews from './pages/admin/AdminReviews'
import AdminMaintenance from './pages/admin/AdminMaintenance'
import AdminCities from './pages/admin/AdminCities'

function Loader() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-[#05060a]">
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 border-4 border-indigo-500/20 rounded-full" />
        <div className="absolute inset-0 border-4 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    </div>
  )
}

function ProtectedRoute({ children, adminOnly = false }) {
  const { user } = useAuth()
  if (!user) return <Navigate to={adminOnly ? '/admin/login' : '/login'} replace />
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" replace />
  return children
}

function AppRoutes() {
  const { user, loading } = useAuth()
  if (loading) return <Loader />
  return (
    <Routes>
      <Route path="/login"          element={user ? <Navigate to={user.role==='admin'?'/admin':'/'} replace /> : <LoginPage />} />
      <Route path="/register"       element={user ? <Navigate to="/" replace /> : <RegisterPage />} />
      <Route path="/admin/login"    element={user?.role==='admin' ? <Navigate to="/admin" replace /> : <AdminLoginPage />} />
      <Route path="/admin/register" element={user?.role==='admin' ? <Navigate to="/admin" replace /> : <AdminRegisterPage />} />
      <Route path="/"         element={<UserLayout><HomePage /></UserLayout>} />
      <Route path="/cars"     element={<UserLayout><CarsPage /></UserLayout>} />
      <Route path="/cars/:id" element={<UserLayout><CarDetailPage /></UserLayout>} />
      <Route path="/bookings" element={<ProtectedRoute><UserLayout><BookingsPage /></UserLayout></ProtectedRoute>} />
      <Route path="/wishlist" element={<ProtectedRoute><UserLayout><WishlistPage /></UserLayout></ProtectedRoute>} />
      <Route path="/profile"  element={<ProtectedRoute><UserLayout><ProfilePage /></UserLayout></ProtectedRoute>} />
      <Route path="/admin" element={<ProtectedRoute adminOnly><AdminLayout /></ProtectedRoute>}>
        <Route index              element={<AdminDashboard />} />
        <Route path="cars"        element={<AdminCars />} />
        <Route path="bookings"    element={<AdminBookings />} />
        <Route path="users"       element={<AdminUsers />} />
        <Route path="reviews"     element={<AdminReviews />} />
        <Route path="maintenance" element={<AdminMaintenance />} />
        <Route path="cities"      element={<AdminCities />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <CityProvider>
        <WishlistProvider>
          <AppRoutes />
        </WishlistProvider>
      </CityProvider>
    </AuthProvider>
  )
}
