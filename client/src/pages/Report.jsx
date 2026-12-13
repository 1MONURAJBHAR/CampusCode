import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { errMsg } from "../api";
import { CATS } from "./Browse.jsx";

export default function Report() {
  const [f, setF] = useState({
    type: "lost",
    name: "",
    category: CATS[0],
    date: new Date().toISOString().slice(0, 10),
    location: "",
    description: "",
  });
  const [file, setFile] = useState(null);
  const [err, setErr] = useState("");
  const nav = useNavigate();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    setErr("");
    const fd = new FormData();
    Object.entries(f).forEach(([k, v]) => fd.append(k, v));
    if (file) fd.append("image", file);
    try {
      await api.post("/items", fd);
      nav("/mine");
    } catch (x) {
      setErr(errMsg(x));
    }
  }
  return (
    <form className="card narrow" onSubmit={submit}>
      <h1>Report an item</h1>
      <label>I have…</label>
      <select value={f.type} onChange={set("type")}>
        <option value="lost">Lost an item</option>
        <option value="found">Found an item</option>
      </select>
      <label>Item name</label>
      <input value={f.name} onChange={set("name")} maxLength={80} required />
      <label>Category</label>
      <select value={f.category} onChange={set("category")}>
        {CATS.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <label>Date</label>
      <input type="date" value={f.date} onChange={set("date")} required />
      <label>Location</label>
      <input
        value={f.location}
        onChange={set("location")}
        maxLength={80}
        required
      />
      <label>Description</label>
      <textarea
        rows={3}
        value={f.description}
        onChange={set("description")}
        maxLength={400}
        required
      />
      <label>Photo (optional, max 5 MB)</label>
      <input
        type="file"
        accept="image/*"
        onChange={(e) => setFile(e.target.files[0])}
      />
      {err && <p className="err">{err}</p>}
      <p>
        <button className="p">Submit report</button>
      </p>
    </form>
  );
}
