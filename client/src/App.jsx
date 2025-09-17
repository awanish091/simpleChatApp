// client/src/App.jsx
import { Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { api } from "./api";
import Nav from "./components/Nav";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Feed from "./pages/Feed";

function useMe() {
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api
      .get("/auth/me")
      .then((res) => setMe(res.data))
      .catch(() => setMe(null))
      .finally(() => setLoading(false));
  }, []);
  return { me, loading, setMe };
}

function Protected({ me, children }) {
  if (!me) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const { me, loading, setMe } = useMe();

  const onAuthed = (user) => setMe(user);
  const onLogout = async () => {
    await api.post("/auth/logout");
    setMe(null);
  };

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <>
      <Nav me={me} onLogout={onLogout} />
      <Routes>
        <Route
          path="/"
          element={<div className="p-6">Welcome to the social app.</div>}
        />
        <Route path="/login" element={<Login onAuthed={onAuthed} />} />
        <Route path="/register" element={<Register onAuthed={onAuthed} />} />
        <Route
          path="/feed"
          element={
            <Protected me={me}>
              <Feed />
            </Protected>
          }
        />
      </Routes>
    </>
  );
}
