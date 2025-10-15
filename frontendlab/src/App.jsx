// src/App.jsx - Single-page CRUD + JSON fetch + Playing XI
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./styles.css";

const API_BASE = "http://localhost:8080/api/players";

function App() {
  const [players, setPlayers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Form state
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [team, setTeam] = useState("");
  const [age, setAge] = useState("");

  // Fetch-by-ID state
  const [fetchId, setFetchId] = useState("");
  const [fetchedJson, setFetchedJson] = useState(null);
  const [fetchError, setFetchError] = useState("");

  // Playing XI state
  const [selectedForXI, setSelectedForXI] = useState([]); // array of player ids

  const roleOptions = [
    { value: "Batsman", label: "Batsman" },
    { value: "Bowler", label: "Bowler" },
    { value: "All-Rounder", label: "All-Rounder" },
    { value: "Wicket-Keeper", label: "Wicket-Keeper" },
  ];

  const loadPlayers = async () => {
    setIsLoading(true);
    setErrorMessage("");
    try {
      const res = await axios.get(API_BASE);
      setPlayers(res.data || []);
    } catch (err) {
      setErrorMessage("Failed to load players");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPlayers();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setRole("");
    setTeam("");
    setAge("");
  };

  const startEdit = (p) => {
    setEditingId(p.id);
    setName(p.name || "");
    setRole(p.role || "");
    setTeam(p.team || "");
    setAge(String(p.age ?? ""));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!name || !role || !team || !age) return;

    const payload = {
      name: name.trim(),
      role,
      team: team.trim(),
      age: Number(age),
    };

    try {
      if (editingId) {
        await axios.put(`${API_BASE}/${editingId}`, payload);
      } else {
        await axios.post(API_BASE, payload);
      }
      await loadPlayers();
      resetForm();
    } catch (err) {
      setErrorMessage("Save failed");
    }
  };

  const onDelete = async (id) => {
    try {
      await axios.delete(`${API_BASE}/${id}`);
      setPlayers((prev) => prev.filter((p) => p.id !== id));
      // Also remove from XI if present
      setSelectedForXI((prev) => prev.filter((pid) => pid !== id));
    } catch (err) {
      setErrorMessage("Delete failed");
    }
  };

  const fetchById = async () => {
    setFetchError("");
    setFetchedJson(null);
    const idNum = Number(fetchId);
    if (!idNum) {
      setFetchError("Enter a valid numeric ID");
      return;
    }
    try {
      const res = await axios.get(`${API_BASE}/${idNum}`);
      if (res.data) setFetchedJson(res.data);
      else setFetchError("Not found");
    } catch {
      setFetchError("Fetch failed or not found");
    }
  };

  const toggleXI = (id) => {
    setSelectedForXI((prev) => {
      if (prev.includes(id)) return prev.filter((pid) => pid !== id);
      if (prev.length >= 11) return prev; // max 11
      return [...prev, id];
    });
  };

  const selectedPlayers = useMemo(
    () => players.filter((p) => selectedForXI.includes(p.id)),
    [players, selectedForXI]
  );

  const xiCounts = useMemo(() => {
    let wk = 0;
    let bowlers = 0;
    selectedPlayers.forEach((p) => {
      if ((p.role || "").toLowerCase().includes("wicket")) wk += 1;
      if ((p.role || "").toLowerCase().includes("bowl")) bowlers += 1;
    });
    return { wk, bowlers, total: selectedPlayers.length };
  }, [selectedPlayers]);

  const xiIsValid = xiCounts.wk >= 1 && xiCounts.bowlers >= 5 && xiCounts.total === 11;

  return (
    <div>
      <div className="navbar">
        <div className="navbar-inner">
          <div className="brand">Cricket Squad Manager</div>
        </div>
      </div>

      <div className="container">
        <div className="card center-card" style={{ width: "100%" }}>
          <h2 style={{ margin: 0 }}>{editingId ? "Edit Player" : "Add Player"}</h2>
          <form className="form" onSubmit={onSubmit}>
            <input className="input" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
            <select className="input" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="">Select role</option>
              {roleOptions.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
            <input className="input" placeholder="Team" value={team} onChange={(e) => setTeam(e.target.value)} />
            <input className="input" type="number" placeholder="Age" value={age} onChange={(e) => setAge(e.target.value)} />
            <div style={{ display: "flex", gap: "0.6rem" }}>
              <button className="btn" type="submit">{editingId ? "Update" : "Add"}</button>
              {editingId && (
                <button className="btn secondary" type="button" onClick={resetForm}>Cancel</button>
              )}
            </div>
          </form>
          {errorMessage && (
            <div style={{ color: "#be123c", marginTop: "0.5rem", fontWeight: 600 }}>{errorMessage}</div>
          )}
        </div>

        <div className="card" style={{ marginTop: "1rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ margin: 0 }}>Players</h3>
            <div style={{ color: "#6b7280" }}>{isLoading ? "Loading..." : `${players.length} total`}</div>
          </div>
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: 32 }}>XI</th>
                <th>Name</th>
                <th>Role</th>
                <th>Team</th>
                <th>Age</th>
                <th style={{ width: 160 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {players.map((p) => (
                <tr key={p.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedForXI.includes(p.id)}
                      onChange={() => toggleXI(p.id)}
                    />
                  </td>
                  <td>{p.name}</td>
                  <td>{p.role}</td>
                  <td>{p.team}</td>
                  <td>{p.age}</td>
                  <td>
                    <button className="action-btn action-edit" onClick={() => startEdit(p)}>Edit</button>
                    <button className="action-btn action-delete" onClick={() => onDelete(p.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card" style={{ marginTop: "1rem" }}>
          <h3 style={{ marginTop: 0 }}>Fetch Player by ID (JSON)</h3>
          <div className="form" style={{ maxWidth: 440 }}>
            <input className="input" placeholder="Player ID" value={fetchId} onChange={(e) => setFetchId(e.target.value)} />
            <div style={{ display: "flex", gap: "0.6rem" }}>
              <button className="btn" type="button" onClick={fetchById}>Fetch</button>
              <button className="btn secondary" type="button" onClick={() => { setFetchId(""); setFetchedJson(null); setFetchError(""); }}>Clear</button>
            </div>
            {fetchError && <div style={{ color: "#be123c", fontWeight: 600 }}>{fetchError}</div>}
            {fetchedJson && (
              <pre style={{ background: "#0f172a", color: "#e2e8f0", padding: "0.9rem", borderRadius: 10, overflowX: "auto" }}>
{JSON.stringify(fetchedJson, null, 2)}
              </pre>
            )}
          </div>
        </div>

        <div className="card" style={{ marginTop: "1rem" }}>
          <h3 style={{ marginTop: 0 }}>Playing XI</h3>
          <div style={{ display: "flex", gap: "1rem", alignItems: "center", flexWrap: "wrap" }}>
            <div><strong>Selected:</strong> {xiCounts.total} / 11</div>
            <div><strong>WK:</strong> {xiCounts.wk} (need ≥ 1)</div>
            <div><strong>Bowlers:</strong> {xiCounts.bowlers} (need ≥ 5)</div>
          </div>
          <div style={{ marginTop: "0.75rem", display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
            {selectedPlayers.map((p) => (
              <span key={p.id} style={{ padding: "0.35rem 0.6rem", background: "#eff6ff", border: "1px solid #dbeafe", borderRadius: 999, fontWeight: 600 }}>
                {p.name} - {p.role}
              </span>
            ))}
          </div>
          <div style={{ marginTop: "0.9rem" }}>
            <button className="btn" type="button" disabled={!xiIsValid} title={xiIsValid ? "" : "Needs 11 total, ≥1 WK, ≥5 bowlers"}>
              Save Playing XI
            </button>
            {!xiIsValid && (
              <div style={{ color: "#b91c1c", marginTop: "0.5rem", fontWeight: 600 }}>
                Select exactly 11 with at least 1 Wicket-Keeper and 5 Bowlers.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
