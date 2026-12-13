import {
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import { useAuth } from "./context/Auth.jsx";
import Browse from "./pages/Browse.jsx";
import Auth from "./pages/Auth.jsx";
import Report from "./pages/Report.jsx";
import Mine from "./pages/Mine.jsx";
import Admin from "./pages/Admin.jsx";

function Guard({ role, children }) {
  const { user, ready } = useAuth();
  if (!ready) return <p className="muted">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <>
      <header>
        <div className="wrap bar">
          <Link to="/" className="brand">
            Campus <span>Lost &amp; Found</span>
          </Link>
          <NavLink to="/">Browse</NavLink>
          {user && <NavLink to="/report">Report item</NavLink>}
          {user && <NavLink to="/mine">My activity</NavLink>}
          {user?.role === "Admin" && <NavLink to="/admin">Admin</NavLink>}
          {user ? (
            <button
              onClick={() => {
                logout();
                nav("/");
              }}
            >
              Log out ({user.name.split(" ")[0]})
            </button>
          ) : (
            <Link to="/login" className="btn p">
              Log in
            </Link>
          )}
        </div>
      </header>
      <main className="wrap">
        <Routes>
          <Route path="/" element={<Browse />} />
          <Route path="/login" element={<Auth />} />
          <Route path="/register" element={<Auth register />} />
          <Route
            path="/report"
            element={
              <Guard>
                <Report />
              </Guard>
            }
          />
          <Route
            path="/mine"
            element={
              <Guard>
                <Mine />
              </Guard>
            }
          />
          <Route
            path="/admin"
            element={
              <Guard role="Admin">
                <Admin />
              </Guard>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
