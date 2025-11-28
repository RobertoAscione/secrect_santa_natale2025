import { Routes, Route, Navigate, Link } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import UserDashboard from "./pages/UserDashboard.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <div>Caricamento...</div>;
  if (!user) return <Navigate to="/login" replace />;

  return children;
}

export default function App() {
  const { user, logout } = useAuth();

  return (
    <div>
      <header
        style={{
          padding: "8px 16px",
          borderBottom: "1px solid #ddd",
          marginBottom: 16,
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <div>
          <strong>Secret Santa 2025</strong>
          {" | "}
          {user && user.role === "ADMIN" && (
            <Link to="/admin" style={{ marginRight: 8 }}>
              Area Admin
            </Link>
          )}
          {user && (
            <Link to="/user" style={{ marginRight: 8 }}>
              Area Utente
            </Link>
          )}
        </div>
        <div>
          {user ? (
            <>
              <span style={{ marginRight: 8 }}>
                Ciao, <strong>{user.name}</strong> ({user.role})
              </span>
              <button onClick={logout}>Logout</button>
            </>
          ) : (
            <Link to="/login">Login</Link>
          )}
        </div>
      </header>

      <main style={{ padding: "0 16px" }}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/user"
            element={
              <PrivateRoute>
                <UserDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <PrivateRoute>
                <AdminDashboard />
              </PrivateRoute>
            }
          />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </main>
    </div>
  );
}
