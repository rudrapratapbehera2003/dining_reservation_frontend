import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './ProtectedRoute'
import AdminRoute from './AdminRoute'

// Layouts
import CustomerLayout from '../layouts/CustomerLayout'
import AdminLayout from '../layouts/AdminLayout'
import AuthLayout from '../layouts/AuthLayout'

// Customer Pages
import HomePage from '../pages/customer/HomePage'
import MenuPage from '../pages/customer/MenuPage'
import ReservationPage from '../pages/customer/ReservationPage'
import MyReservationsPage from '../pages/customer/MyReservationsPage'
import MyOrdersPage from '../pages/customer/MyOrdersPage'

// Auth Pages
import LoginPage from '../pages/auth/LoginPage'
import RegisterPage from '../pages/auth/RegisterPage'

// Admin Pages
import AdminDashboard from '../pages/admin/AdminDashboard'
import AdminReservations from '../pages/admin/AdminReservations'
import AdminTables from '../pages/admin/AdminTables'
import AdminMenu from '../pages/admin/AdminMenu'
import AdminOrders from '../pages/admin/AdminOrders'
import AdminReports from '../pages/admin/AdminReports'

const AppRouter = () => {
  return (
    <Routes>
      {/* ========== Auth Routes ========== */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* ========== Customer Routes ========== */}
      <Route element={<CustomerLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/menu" element={<MenuPage />} />
        <Route path="/reservations" element={<ReservationPage />} />

        {/* Protected customer pages */}
        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute>
              <MyReservationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <MyOrdersPage />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* ========== Admin Routes ========== */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="reservations" element={<AdminReservations />} />
        <Route path="tables" element={<AdminTables />} />
        <Route path="menu" element={<AdminMenu />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="reports" element={<AdminReports />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default AppRouter
