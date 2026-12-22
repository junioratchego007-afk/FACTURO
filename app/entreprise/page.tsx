"use client";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

export default function Entreprise() {
  const [v, setV] = useState({ nom: "", telephone: "", ifu: "" });
  const [message, setMessage] = useState("");

  useEffect(() => {
    supabase.from("entreprises").select("nom, telephone, ifu").maybeSingle().then(({ data }) => {
      if (data) setV({ nom: data.nom, telephone: data.telephone ?? "", ifu: data.ifu ?? "" });
    });
  }, []);

  async function enregistrer() {
    if (!v.nom.trim()) return setMessage("Écrivez le nom.");
    const { error } = await supabase.from("entreprises").upsert(v, { onConflict: "user_id" });
    setMessage(error ? error.message : "Enregistré.");
  }

  const champ = "rounded-lg bg-white p-3 text-black";

  return (
    <main className="min-h-screen bg-slate-950 text-white flex flex-col gap-3 p-6">
      <a href="/connexion" className="underline">Retour</a>
      <h1 className="text-3xl font-bold">Mon entreprise</h1>
      <input className={champ} placeholder="Nom" value={v.nom} onChange={(e) => setV({ ...v, nom: e.target.value })} />
      <input className={champ} placeholder="Téléphone" value={v.telephone} onChange={(e) => setV({ ...v, telephone: e.target.value })} />
      <input className={champ} placeholder="IFU (facultatif)" value={v.ifu} onChange={(e) => setV({ ...v, ifu: e.target.value })} />
      <button className="rounded-full bg-blue-600 p-3 font-semibold" onClick={enregistrer}>Enregistrer</button>
      <p>{message}</p>
    </main>
  );
}
