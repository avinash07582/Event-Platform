import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import MyEvents from "./pages/MyEvents";
import CreateEvent from "./pages/CreateEvent";
import EditEvent from "./pages/EditEvent";
import ManageEvent from "./pages/ManageEvent";
import LandingPageBuilder from "./pages/LandingPageBuilder";
import FormBuilder from "./pages/FormBuilder";
import Tickets from "./pages/Tickets";
import PublicEvent from "./pages/PublicEvent";
import Confirmation from "./pages/Confirmation";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/events" element={<MyEvents />} />
          <Route path="/events/new" element={<CreateEvent />} />
          <Route path="/events/:id/edit" element={<EditEvent />} />
          <Route path="/events/:id/manage" element={<ManageEvent />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
        import LandingPageBuilder from "./pages/LandingPageBuilder";

<Route path="/events/:id/landing-page" element={<LandingPageBuilder />} />
<Route path="/events/:id/form" element={<FormBuilder/>} />
<Route path="/events/:id/tickets" element={<Tickets/>} />
<Route path="/event/:slug" element={<PublicEvent />} />
<Route path="/event/:slug/confirmation/:registrationId" element={<Confirmation />} />
      </Routes>
    </BrowserRouter>
  );
}
