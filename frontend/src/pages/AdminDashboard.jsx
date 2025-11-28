import { useEffect, useState } from "react";
import api from "../api";

export default function AdminDashboard() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    groupId: "",
    familyId: "",
    role: "USER",
  });
  const [message, setMessage] = useState(null);

  useEffect(() => {
    async function loadGroups() {
      try {
        const res = await api.get("/admin/groups");
        setGroups(res.data);
      } catch (err) {
        console.error("Errore caricando groups", err);
      } finally {
        setLoading(false);
      }
    }
    loadGroups();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  }

  async function handleCreateUser(e) {
    e.preventDefault();
    setMessage(null);
    try {
      const payload = {
        ...form,
        groupId: Number(form.groupId),
        familyId: Number(form.familyId),
      };
      const res = await api.post("/admin/users", payload);
      setMessage(`Utente creato: ${res.data.name} (${res.data.email})`);
      setForm((f) => ({
        ...f,
        name: "",
        email: "",
        password: "",
      }));
    } catch (err) {
      console.error("Errore creando utente", err);
      if (err.response?.data?.error) {
        setMessage(`Errore: ${err.response.data.error}`);
      } else {
        setMessage("Errore sconosciuto");
      }
    }
  }

  if (loading) return <div>Caricamento area admin...</div>;

  return (
    <div style={{ maxWidth: 800, margin: "0 auto" }}>
      <h1>Area Admin</h1>

      <section style={{ marginBottom: 32 }}>
        <h2>Gruppi e famiglie</h2>
        {groups.length === 0 && <p>Nessun gruppo trovato.</p>}
        {groups.map((g) => (
          <div
            key={g.id}
            style={{
              border: "1px solid #ddd",
              padding: 8,
              marginBottom: 8,
              borderRadius: 4,
            }}
          >
            <strong>
              {g.name} ({g.year}) - estrazione:{" "}
              {g.isDrawDone ? "COMPLETATA" : "NON ANCORA"}
            </strong>
            <ul>
              {g.families.map((f) => (
                <li key={f.id}>
                  {f.name} (familyId: {f.id})
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section>
        <h2>Crea nuovo utente</h2>
        <form onSubmit={handleCreateUser}>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            <div style={{ flex: "1 1 200px" }}>
              <label>
                Nome
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  style={{ width: "100%" }}
                />
              </label>
            </div>
            <div style={{ flex: "1 1 200px" }}>
              <label>
                Email
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  style={{ width: "100%" }}
                />
              </label>
            </div>
            <div style={{ flex: "1 1 200px" }}>
              <label>
                Password iniziale
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  style={{ width: "100%" }}
                />
              </label>
            </div>
           <div style={{ flex: "1 1 120px" }}>
  <label>
    Gruppo
    <select
      name="groupId"
      value={form.groupId}
      onChange={handleChange}
      style={{ width: "100%" }}
      required
    >
      <option value="">-- seleziona --</option>
      {groups.map((g) => (
        <option key={g.id} value={g.id}>
          {g.name} (ID {g.id})
        </option>
      ))}
    </select>
  </label>
</div>

<div style={{ flex: "1 1 120px" }}>
  <label>
    Famiglia
    <select
      name="familyId"
      value={form.familyId}
      onChange={handleChange}
      style={{ width: "100%" }}
      required
      disabled={!form.groupId} // finché non scelgo un gruppo
    >
      <option value="">-- seleziona --</option>
      {groups
        .find((g) => g.id === Number(form.groupId))
        ?.families.map((f) => (
          <option key={f.id} value={f.id}>
            {f.name} (ID {f.id})
          </option>
        ))}
    </select>
  </label>
</div>

            <div style={{ flex: "1 1 120px" }}>
              <label>
                Ruolo
                <select
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  style={{ width: "100%" }}
                >
                  <option value="USER">USER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </label>
            </div>
          </div>
          <button type="submit" style={{ marginTop: 12 }}>
            Crea utente
          </button>
        </form>
        {message && <p style={{ marginTop: 8 }}>{message}</p>}
      </section>
    </div>
  );
}
