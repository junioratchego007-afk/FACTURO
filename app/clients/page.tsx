"use client";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

type Client = { id: string; nom: string; telephone: string | null };

export default function Clients() {
  const [liste, setListe] = useState<Client[]>([]);
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [id, setId] = useState("");
  const [message, setMessage] = useState("");

  async function charger() {
    const { data: s } = await supabase.auth.getSession();
    if (!s.session) return setMessage("Connectez-vous d'abord.");
    const { data, error } = await supabase.from("clients").select("id, nom, telephone").order("nom");
    if (error) setMessage(error.message);
    else setListe(data);
  }

  useEffect(() => { charger(); }, []);

  async function enregistrer() {
    if (!nom.trim()) return setMessage("Écrivez le nom du client.");
    const fiche = { nom: nom.trim(), telephone };
    const { error } = id
      ? await supabase.from("clients").update(fiche).eq("id", id)
      : await supabase.from("clients").insert(fiche);
    if (error) return setMessage(error.message);
    setNom(""); setTelephone(""); setId(""); setMessage("Enregistré.");
    charger();
  }

  async function supprimer(c: Client) {
    if (!window.confirm("Supprimer " + c.nom + " ?")) return;
    const { error } = await supabase.from("clients").delete().eq("id", c.id);
    setMessage(error ? error.message : "Supprimé.");
    charger();
  }

  const champ = "rounded-lg bg-white p-3 text-black";

  return (
    <main className="min-h-screen bg-slate-950 text-white flex flex-col gap-3 p-6">
      <a href="/connexion" className="underline">Retour</a>
      <h1 className="text-3xl font-bold">Mes clients</h1>
      <input className={champ} placeholder="Nom" value={nom} onChange={(e) => setNom(e.target.value)} />
      <input className={champ} type="tel" placeholder="Téléphone" value={telephone} onChange={(e) => setTelephone(e.target.value)} />
      <button className="rounded-full bg-blue-600 p-3 font-semibold" onClick={enregistrer}>
        {id ? "Modifier" : "Ajouter"}
      </button>
      <p>{message}</p>
      {liste.map((c) => (
        <div key={c.id} className="rounded-lg bg-slate-800 p-3">
          <p className="font-semibold">{c.nom}</p>
          <p>{c.telephone}</p>
          <button className="mr-6 underline" onClick={() => { setId(c.id); setNom(c.nom); setTelephone(c.telephone ?? ""); }}>Modifier</button>
          <button className="underline text-red-400" onClick={() => supprimer(c)}>Supprimer</button>
        </div>
      ))}
    </main>
  );
}
