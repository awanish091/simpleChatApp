// client/src/components/Nav.jsx
import { Link } from "react-router-dom";

export default function Nav({ me, onLogout }) {
  return (
    <nav className="flex items-center justify-between px-6 py-3 bg-gray-900 text-white">
      <div className="flex gap-4">
        <Link to="/" className="hover:underline">
          Home
        </Link>
        <Link to="/feed" className="hover:underline">
          Feed
        </Link>
      </div>
      <div className="flex gap-4">
        {me ? (
          <>
            <span className="font-medium">{me.name || me.email}</span>
            <button
              onClick={onLogout}
              className="bg-red-500 hover:bg-red-600 px-3 py-1 rounded text-sm"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="hover:underline">
              Login
            </Link>
            <Link to="/register" className="hover:underline">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
