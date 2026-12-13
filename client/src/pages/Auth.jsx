import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { errMsg } from "../api";
import { useAuth } from "../context/Auth.jsx";

export default function Auth({ register }) {
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");
  const { login } = useAuth();
  const nav = useNavigate();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    setErr("");
    try {
      const { data } = await api.post(
        register ? "/auth/register" : "/auth/login",
        f,
      );
      login(data);
      nav(data.user.role === "Admin" ? "/admin" : "/");
    } catch (x) {
      setErr(errMsg(x));
    }
  }
  return (
    <form className="card narrow" onSubmit={submit}>
      <h1>{register ? "Create account" : "Log in"}</h1>
      {register && (
        <>
          <label>Full name</label>
          <input value={f.name} onChange={set("name")} required />
        </>
      )}
      <label>Email</label>
      <input type="email" value={f.email} onChange={set("email")} required />
      <label>Password</label>
      <input
        type="password"
        minLength={6}
        value={f.password}
        onChange={set("password")}
        required
      />
      {err && <p className="err">{err}</p>}
      <p>
        <button className="p full">{register ? "Register" : "Log in"}</button>
      </p>
      <p className="muted center">
        {register ? (
          <>
            Have an account? <Link to="/login">Log in</Link>
          </>
        ) : (
          <>
            New here? <Link to="/register">Register</Link>
          </>
        )}
      </p>
    </form>
  );
}
