import { useEffect, useState } from "react";
import api, { errMsg } from "../api";

export default function Admin() {
  const [stats, setStats] = useState({});
  const [pending, setPending] = useState([]);
  const [items, setItems] = useState([]);
  const [reasons, setReasons] = useState({});
  const [err, setErr] = useState("");
  const load = () => {
    api.get("/admin/stats").then((r) => setStats(r.data));
    api.get("/claims/pending").then((r) => setPending(r.data));
    api.get("/items").then((r) => setItems(r.data));
  };
  useEffect(load, []);
  const act = (p) => p.then(load).catch((e) => setErr(errMsg(e)));
  const decide = (id, decision) =>
    act(api.patch(`/claims/${id}`, { decision, reason: reasons[id] || "" }));
  const S = [
    ["total", "Total reports"],
    ["lost", "Lost"],
    ["found", "Found"],
    ["open", "Open items"],
    ["pendingClaims", "Claims to review"],
    ["resolved", "Resolved"],
  ];
  return (
    <>
      <h1>Admin dashboard</h1>
      {err && <p className="err">{err}</p>}
      <div className="stats">
        {S.map(([k, l]) => (
          <div className="card" key={k}>
            <b className="big">{stats[k] ?? "–"}</b>
            <span className="muted">{l}</span>
          </div>
        ))}
      </div>
      <h2>Pending claims</h2>
      <div className="card list">
        {pending.map((c) => (
          <div key={c._id} className="col">
            <span>
              <b>{c.itemId?.name}</b>{" "}
              <span className="muted">
                ({c.itemId?.type}, {c.itemId?.location}, {c.itemId?.date})
              </span>
              <br />
              <span className="muted">Item description:</span>{" "}
              {c.itemId?.description}
              <br />
              <span className="muted">Claim by {c.claimantId?.name}:</span> “
              {c.message}”
            </span>
            <span className="row2">
              <input
                placeholder="Reason (sent on rejection)"
                onChange={(e) =>
                  setReasons({ ...reasons, [c._id]: e.target.value })
                }
              />
              <button className="ok" onClick={() => decide(c._id, "Approved")}>
                Approve
              </button>
              <button className="bad" onClick={() => decide(c._id, "Rejected")}>
                Reject
              </button>
            </span>
          </div>
        ))}
        {!pending.length && <p className="muted">No claims waiting.</p>}
      </div>
      <h2>All reports</h2>
      <div className="card list">
        {items.map((i) => (
          <div key={i._id}>
            <span>
              <span className={`tag ${i.type}`}>{i.type}</span>
              <b>{i.name}</b>{" "}
              <span className="muted">
                {i.location} · {i.status}
              </span>
            </span>
            <span>
              {i.verified ? (
                <span className="tag">✔ Verified</span>
              ) : (
                <button
                  onClick={() => act(api.patch(`/items/${i._id}/verify`))}
                >
                  Verify
                </button>
              )}{" "}
              <button
                className="bad"
                onClick={() => act(api.delete(`/items/${i._id}`))}
              >
                Remove
              </button>
            </span>
          </div>
        ))}
      </div>
    </>
  );
}
