import { BrowserRouter, Route, Routes } from "react-router";
import { AuthProvider } from "./auth/AuthProvider";
import { RequireAuth } from "./auth/RequireAuth";
import { SiteLayout } from "./components/SiteLayout";
import { BookingPage } from "./pages/BookingPage";
import { ConfirmationPage } from "./pages/ConfirmationPage";
import { PayPage } from "./pages/PayPage";
import { AboutPage, ContactPage, FacilitiesPage, GalleryPage, NotFoundPage } from "./pages/InfoPages";
import { HomePage } from "./pages/HomePage";
import { LoginPage } from "./pages/LoginPage";
import { MyReservationsPage } from "./pages/MyReservationsPage";
import { ProfilePage } from "./pages/ProfilePage";
import { RegisterPage } from "./pages/RegisterPage";
import { ReservationDetailsPage } from "./pages/ReservationDetailsPage";
import { RoomDetailsPage } from "./pages/RoomDetailsPage";
import { RoomsPage } from "./pages/RoomsPage";
import { SearchPage } from "./pages/SearchPage";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/rooms" element={<RoomsPage />} />
            <Route path="/rooms/:id" element={<RoomDetailsPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/facilities" element={<FacilitiesPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/book" element={<BookingPage />} />
            <Route path="/booking/:id/pay" element={<RequireAuth><PayPage /></RequireAuth>} />
            <Route path="/booking/confirmation/:id" element={<RequireAuth><ConfirmationPage /></RequireAuth>} />
            <Route path="/account/reservations" element={<RequireAuth><MyReservationsPage /></RequireAuth>} />
            <Route path="/account/reservations/:id" element={<RequireAuth><ReservationDetailsPage /></RequireAuth>} />
            <Route path="/account/profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
