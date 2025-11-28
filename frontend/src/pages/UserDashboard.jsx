import { useEffect, useState } from "react";
import api from "../api";
import { useAuth } from "../AuthContext.jsx";

export default function UserDashboard() {
  const { user } = useAuth();
  const [letter, setLetter] = useState("");
  const [savedLetter, setSavedLetter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get("/me/letter");
        if (res.data && res.data.text) {
          setLetter(res.data.text);
          setSavedLetter(res.data);
        }
      } catch (err) {
        console.error("Errore caricando lettera", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.post("/me/letter", { text: letter });
      setSavedLetter(res.data);
    } catch (err) {
      console.error("Errore salvando lettera", err);
      alert("Errore nel salvataggio della lettera");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div>Caricamento area utente...</div>;

  return (
    <div style={{ maxWidth: 700, margin: "0 auto" }}>
      <h1>Area Utente</h1>

      <section style={{ marginBottom: 24 }}>
        <h2>I tuoi dati</h2>
        <p>
          <strong>Nome:</strong> {user.name}
          <br />
          <strong>Email:</strong> {user.email}
          <br />
          <strong>Ruolo:</strong> {user.role}
        </p>
      </section>

      <section>
        <h2>La tua lettera a Babbo Natale</h2>
        <form onSubmit={handleSave}>
          <textarea
            rows={8}
            style={{ width: "100%", marginBottom: 8 }}
            value={letter}
            onChange={(e) => setLetter(e.target.value)}
            placeholder="Scrivi qui i tuoi desideri per il regalo..."
          />
          <br />
          <button type="submit" disabled={saving}>
            {saving ? "Salvataggio..." : "Salva lettera"}
          </button>
        </form>
        {savedLetter && (
          <p style={{ marginTop: 8 }}>
            Lettera salvata ✅
            <br />
            <small>
              Ultimo salvataggio:{" "}
              {new Date(savedLetter.createdAt).toLocaleString()}
            </small>
          </p>
        )}
      </section>

      <section style={{ marginTop: 32 }}>
        <h2>Il tuo destinatario (prossimamente)</h2>
        <p>
          Qui mostreremo il nome della persona a cui devi fare il regalo e la
          sua lettera, quando implementeremo gli endpoint di estrazione 🎁
        </p>
      </section>
    </div>
  );
}
