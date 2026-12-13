import { useEffect, useState } from "react";
import api, { errMsg } from "../api";
import { useAuth } from "../context/Auth.jsx";

export const CATS = [
  "ID Card",
  "Wallet",
  "Bottle",
  "Calculator",
  "Charger",
  "Keys",
  "Bag",
  "Electronics",
  "Books",
  "Other",
];

export function ItemCard({ item, onClaim, mine }) {
  return (
    <div className="card item">
      <div className="ph">
        {item.imageUrl ? <img src={item.imageUrl} alt={item.name} /> : "📦"}
      </div>
      <div className="b">
        <div>
          <span className={`tag ${item.type}`}>{item.type}</span>
          <span className="tag">{item.status}</span>
          {item.verified && <span className="tag">✔ Verified</span>}
        </div>
        <b>{item.name}</b>
        <div className="muted">
          {item.category} · {item.location} · {item.date}
        </div>
        <div>{item.description}</div>
        {mine ? (
          <span className="muted">Your report</span>
        ) : (
          onClaim &&
          item.status !== "Resolved" && (
            <button className="p" onClick={() => onClaim(item)}>
              Send claim request
            </button>
          )
        )}
      </div>
    </div>
  );
}

export default function Browse() {
  const { user } = useAuth();
  const [f, setF] = useState({
    q: "",
    category: "",
    type: "",
    location: "",
    date: "",
  });
  const [items, setItems] = useState([]);
  const [claim, setClaim] = useState(null);
  const [msg, setMsg] = useState("");
  const [note, setNote] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    const t = setTimeout(
      () =>
        api
          .get("/items", { params: f })
          .then((r) => setItems(r.data))
          .catch((e) => setNote(errMsg(e))),
      250,
    );
    return () => clearTimeout(t);
  }, [f]);

  async function send() {
    try {
      await api.post("/claims", { itemId: claim._id, message: msg });
      setClaim(null);
      setMsg("");
      setNote("Claim sent. An admin will review it.");
      setItems((p) =>
        p.map((i) => (i._id === claim._id ? { ...i, status: "Claimed" } : i)),
      );
    } catch (e) {
      setNote(errMsg(e));
    }
  }
  const onClaim = (i) =>
    user ? setClaim(i) : setNote("Please log in to send a claim.");

  return (
    <>
      <h1>Lost &amp; found items</h1>
      <p className="muted">
        Every claim is verified by an admin before handover.
      </p>
      <div className="card row">
        <div>
          <label>Keyword</label>
          <input value={f.q} onChange={set("q")} placeholder="e.g. bottle" />
        </div>
        <div>
          <label>Category</label>
          <select value={f.category} onChange={set("category")}>
            <option value="">All</option>
            {CATS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label>Type</label>
          <select value={f.type} onChange={set("type")}>
            <option value="">Lost &amp; found</option>
            <option value="lost">Lost</option>
            <option value="found">Found</option>
          </select>
        </div>
        <div>
          <label>Location</label>
          <input value={f.location} onChange={set("location")} />
        </div>
        <div>
          <label>On or after</label>
          <input type="date" value={f.date} onChange={set("date")} />
        </div>
      </div>
      {note && (
        <p className="note" onClick={() => setNote("")}>
          {note}
        </p>
      )}
      <div className="grid">
        {items.map((i) => (
          <ItemCard
            key={i._id}
            item={i}
            mine={user && i.userId === user.id}
            onClaim={user?.role === "Student" || !user ? onClaim : null}
          />
        ))}
        {!items.length && <p className="muted">No items match.</p>}
      </div>
      {claim && (
        <div className="modal" onClick={() => setClaim(null)}>
          <div className="card" onClick={(e) => e.stopPropagation()}>
            <h2>Claim: {claim.name}</h2>
            <p className="muted">
              Describe something only the owner would know.
            </p>
            <textarea
              rows={4}
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              maxLength={400}
            />
            <p>
              <button className="p" onClick={send}>
                Send claim
              </button>{" "}
              <button onClick={() => setClaim(null)}>Cancel</button>
            </p>
          </div>
        </div>
      )}
    </>
  );
}
