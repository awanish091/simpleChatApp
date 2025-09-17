// client/src/pages/Register.jsx
import { useState } from "react";
import { api } from "../api";
import { Link, useNavigate } from "react-router-dom";

export default function Register({ onAuthed }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      const { data } = await api.post("/auth/register", {
        name,
        email,
        password,
      });
      onAuthed(data);
      navigate("/feed");
    } catch (e) {
      setErr(e.response?.data?.error || "Registration failed");
    }
  };

  return (
    <form
      onSubmit={submit}
      className="max-w-sm mx-auto mt-10 p-6 bg-white shadow rounded space-y-4"
    >
      <h2 className="text-xl font-bold">Register</h2>
      {err && <div className="text-red-600 text-sm">{err}</div>}
      <input
        className="border p-2 w-full rounded"
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <input
        className="border p-2 w-full rounded"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        className="border p-2 w-full rounded"
        placeholder="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded">
        Create account
      </button>
      <div className="text-sm text-gray-600">
        Have an account?{" "}
        <Link to="/login" className="text-blue-600 hover:underline">
          Login
        </Link>
      </div>
    </form>
  );
}
