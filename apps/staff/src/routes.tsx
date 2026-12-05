import { Navigate, Route, Routes } from "react-router";
import RequireAccess from "./auth/RequireAccess";
import AppLayout from "./components/AppLayout";
import DashboardPage from "./pages/DashboardPage";
import GuestsPage from "./pages/GuestsPage";
import HousekeepingPage from "./pages/HousekeepingPage";
import InvoiceDetailPage from "./pages/InvoiceDetailPage";
import InvoicesPage from "./pages/InvoicesPage";
import LoginPage from "./pages/LoginPage";
import MaintenancePage from "./pages/MaintenancePage";
import NewReservationPage from "./pages/NewReservationPage";
import NotFoundPage from "./pages/NotFoundPage";
import ReportPage from "./pages/ReportPage";
import ReportsPage from "./pages/ReportsPage";
import ReservationDetailPage from "./pages/ReservationDetailPage";
import ReservationsPage from "./pages/ReservationsPage";
import RoomsPage from "./pages/RoomsPage";
import RoomTypesPage from "./pages/RoomTypesPage";
import ServicesPage from "./pages/ServicesPage";
import StaysPage from "./pages/StaysPage";
import SettingsPage from "./pages/SettingsPage";
import AuditPage from "./pages/AuditPage";
import UsersPage from "./pages/UsersPage";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route element={<AppLayout />}>
        <Route element={<RequireAccess />}>
          <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="/rooms" element={<RoomsPage />} />
                    <Route path="/room-types" element={<RoomTypesPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/reservations" element={<ReservationsPage />} />
          <Route path="/reservations/new" element={<NewReservationPage />} />
          <Route path="/reservations/:id" element={<ReservationDetailPage />} />
                    <Route path="/stays" element={<StaysPage />} />
          <Route path="/invoices" element={<InvoicesPage />} />
          <Route path="/invoices/:id" element={<InvoiceDetailPage />} />
          <Route path="/guests" element={<GuestsPage />} />
          <Route path="/housekeeping" element={<HousekeepingPage />} />
          <Route path="/maintenance" element={<MaintenancePage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/reports/:slug" element={<ReportPage />} />
                    <Route path="/users" element={<UsersPage />} />
                    <Route path="/settings" element={<SettingsPage />} />
                   <Route path="/audit" element={<AuditPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
}