import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'

import LoginPage from './pages/auth/LoginPage'
import MesasPage from './pages/garcom/MesasPage'
import PedidoPage from './pages/garcom/PedidoPage'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminCardapio from './pages/admin/AdminCardapio'

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const token = useAuthStore(s => s.token)
  return token ? <>{children}</> : <Navigate to="/login" />
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { token, isAdmin } = useAuthStore()
  if (!token) return <Navigate to="/login" />
  if (!isAdmin()) return <Navigate to="/mesas" />
  return <>{children}</>
}

export default function Router() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route path="/mesas" element={
          <PrivateRoute><MesasPage /></PrivateRoute>
        } />

        <Route path="/pedido/:id" element={
          <PrivateRoute><PedidoPage /></PrivateRoute>
        } />

        <Route path="/admin" element={
          <AdminRoute><AdminDashboard /></AdminRoute>
        } />

        <Route path="/admin/cardapio" element={
          <AdminRoute><AdminCardapio /></AdminRoute>
        } />

        <Route path="*" element={<Navigate to="/mesas" />} />
      </Routes>
    </BrowserRouter>
  )
}