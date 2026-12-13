import { useEffect, useState } from "react";
import api from "../api";
import { ItemCard } from "./Browse.jsx";

export default function Mine() {
  const [items, setItems] = useState([]);
  const [claims, setClaims] = useState([]);
  const [notes, setNotes] = useState([]);
  const load = () => {
    api.get("/items/mine").then((r) => setItems(r.data));
    api.get("/claims/mine").then((r) => setClaims(r.data));
    api.get("/notifications").then((r) => setNotes(r.data));
  };
  useEffect(load, []);
  const readAll = () => api.patch("/notifications/read").then(load);
  const del = (id) => api.delete(`/items/${id}`).then(load);
  return (
    <>
      <h1>My activity</h1>
      <h2>
        Notifications{" "}
        {notes.some((n) => !n.isRead) && (
          <button onClick={readAll}>Mark all read</button>
        )}
      </h2>
      <div className="card list">
        {notes.map((n) => (
          <div key={n._id}>
            <span>
              {!n.isRead && "● "}
              {n.message}
            </span>
            <span className="muted">
              {new Date(n.createdAt).toLocaleString()}
            </span>
          </div>
        ))}
        {!notes.length && <p className="muted">Nothing yet.</p>}
      </div>
      <h2>My claim requests</h2>
      <div className="card list">
        {claims.map((c) => (
          <div key={c._id}>
            <span>
              <b>{c.itemId?.name || "(removed)"}</b>
              <br />
              <span className="muted">
                “{c.message}”{c.reason && ` · Admin note: ${c.reason}`}
              </span>
            </span>
            <b className={c.status}>{c.status}</b>
          </div>
        ))}
        {!claims.length && <p className="muted">No claims sent.</p>}
      </div>
      <h2>My reports</h2>
      <div className="grid">
        {items.map((i) => (
          <div key={i._id}>
            <ItemCard item={i} mine />
            <button className="bad" onClick={() => del(i._id)}>
              Delete
            </button>
          </div>
        ))}
        {!items.length && <p className="muted">No reports yet.</p>}
      </div>
    </>
  );
}
