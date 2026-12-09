import { Link, useNavigate } from "react-router-dom";
import { logout } from "../api/auth";

export default function Navbar({ user }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  };

  return (
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          to={user ? "/dashboard" : "/login"}
          className="text-lg font-semibold text-indigo-600"
        >
          Event Platform
        </Link>

        {user ? (
          <div className="flex items-center gap-4 sm:gap-6">
            <nav className="flex items-center gap-4 text-sm font-medium text-slate-700">
              <Link to="/dashboard" className="hover:text-indigo-600">
                Dashboard
              </Link>
              <Link to="/events" className="hover:text-indigo-600">
                My Events
              </Link>
              <Link to="/events/new" className="hover:text-indigo-600">
                Create Event
              </Link>
            </nav>

            <div className="flex items-center gap-3">
              {user.logo ? (
                <img
                  src={user.logo}
                  alt={user.name}
                  className="h-8 w-8 rounded-full object-cover border border-slate-200"
                />
              ) : null}
              <span className="text-sm font-medium text-slate-800">
                {user.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                Logout
              </button>
            </div>
          </div>
        ) : (
          <nav className="flex items-center gap-3">
            <Link
              to="/login"
              className="text-sm font-medium text-slate-700 hover:text-indigo-600"
            >
              Login
            </Link>
            <Link
              to="/signup"
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 transition"
            >
              Sign Up
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
