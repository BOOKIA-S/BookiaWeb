import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import ReaderRoute from './components/ReaderRoute';
import BookDetailPage from './pages/BookDetailPage';
import ChangePasswordPage from './pages/ChangePasswordPage';
import AboutPage from './pages/AboutPage';
import AdminLoginPage from './pages/AdminLoginPage';
import FavoritesPage from './pages/FavoritesPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import MyReservationsPage from './pages/MyReservationsPage';
import NotFoundPage from './pages/NotFoundPage';
import PrivacyPage from './pages/PrivacyPage';
import ProfilePage from './pages/ProfilePage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import StoreDetailPage from './pages/StoreDetailPage';
import StoresPage from './pages/StoresPage';
import PanelSummary from './pages/admin/PanelSummary';
import AdminLayout, { AdminIndexRedirect } from './pages/admin/AdminLayout';
import AuditLogAdmin from './pages/admin/AuditLogAdmin';
import BooksAdmin from './pages/admin/BooksAdmin';
import MyStoreAdmin from './pages/admin/MyStoreAdmin';
import OffersAdmin from './pages/admin/OffersAdmin';
import ReservationsAdmin from './pages/admin/ReservationsAdmin';
import StoreOwnersAdmin from './pages/admin/StoreOwnersAdmin';
import StoresAdmin from './pages/admin/StoresAdmin';

function StoreRedirect() {
  const { id } = useParams();
  return <Navigate to={`/librerias/${id}`} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="libros/:id" element={<BookDetailPage />} />
        <Route path="librerias" element={<StoresPage />} />
        <Route path="librerias/:id" element={<StoreDetailPage />} />
        {/* Old addresses keep working. */}
        <Route path="establecimientos" element={<Navigate to="/librerias" replace />} />
        <Route path="establecimientos/:id" element={<StoreRedirect />} />
        <Route path="sobre" element={<AboutPage />} />
        <Route path="privacidad" element={<PrivacyPage />} />
        <Route path="ingresar" element={<LoginPage />} />
        <Route path="olvide-contrasena" element={<ForgotPasswordPage />} />
        <Route path="restablecer-contrasena" element={<ResetPasswordPage />} />
        <Route element={<ReaderRoute />}>
          <Route path="favoritos" element={<FavoritesPage />} />
          <Route path="perfil" element={<ProfilePage />} />
          <Route path="mis-reservas" element={<MyReservationsPage />} />
        </Route>
        <Route path="admin/login" element={<AdminLoginPage />} />
        <Route path="cambiar-contrasena" element={<ChangePasswordPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminIndexRedirect />} />
            <Route path="resumen" element={<PanelSummary />} />
            {/* Admins see every store's reservations, store owners only their own. */}
            <Route path="reservas" element={<ReservationsAdmin />} />
            <Route element={<ProtectedRoute role="admin" />}>
              <Route path="libros" element={<BooksAdmin />} />
              <Route path="establecimientos" element={<StoresAdmin />} />
              <Route path="ofertas" element={<OffersAdmin />} />
              <Route path="duenos" element={<StoreOwnersAdmin />} />
              <Route path="bitacora" element={<AuditLogAdmin />} />
            </Route>
            <Route element={<ProtectedRoute role="store_owner" />}>
              <Route path="mi-tienda" element={<MyStoreAdmin />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
