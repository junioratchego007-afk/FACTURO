"use client";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { telecharger } from "../../lib/pdf";

const vide = { d: "", q: "1", p: "" };
const f = (n: number) => n.toLocaleString("fr-FR") + " F";
const calcul = (lignes: any[], taux: number) => {
  const ht = Math.round(lignes.reduce((s, l) => s + Number(l.q) * Number(l.p), 0));
  const taxe = Math.round((ht * taux) / 100);
  return { ht, taxe, total: ht + taxe };
};

export default function Factures() {
  const [clients, setClients] = useState<any[]>([]);
  const [liste, setListe] = useState<any[]>([]);
  const [client, setClient] = useState("");
  const [echeance, setEcheance] = useState("");
  const [taux, setTaux] = useState("0");
  const [lignes, setLignes] = useState([vide]);
  const [message, setMessage] = useState("");

  async function charger() {
    const { data: s } = await supabase.auth.getSession();
    if (!s.session) return setMessage("Connectez-vous d'abord.");
    const c = await supabase.from("clients").select("id, nom").order("nom");
    const r = await supabase.from("factures").select("*, clients(nom, telephone)").order("numero", { ascending: false });
    if (c.error || r.error) return setMessage((c.error || r.error)!.message);
    setClients(c.data);
    setListe(r.data);
  }

  useEffect(() => { charger(); }, []);

  function changer(i: number, cle: string, v: string) {
    setLignes(lignes.map((l, j) => (j === i ? { ...l, [cle]: v } : l)));
  }

  async function creer() {
    const ok = lignes.every((l) => l.d.trim() && Number(l.q) > 0 && l.p !== "" && Number(l.p) >= 0);
    if (!client || !ok) return setMessage("Choisissez un client et remplissez chaque ligne.");
    const { error } = await supabase.from("factures").insert({
      client_id: client, echeance: echeance || null, taux_taxe: Number(taux), lignes,
    });
    if (error) return setMessage(error.message);
    setLignes([vide]); setMessage("Facture créée.");
    charger();
  }

  async function statut(id: string, s: string) {
    if (!window.confirm("Confirmer ?")) return;
    const { error } = await supabase.from("factures").update({ statut: s }).eq("id", id);
    setMessage(error ? error.message : "Mis à jour.");
    charger();
  }

  const champ = "w-full rounded-lg bg-white p-3 text-black";
  const t = calcul(lignes, Number(taux));

  return (
    <main className="min-h-screen bg-slate-950 text-white flex flex-col gap-3 p-6">
      <a href="/connexion" className="underline">Retour</a>
      <h1 className="text-3xl font-bold">Mes factures pro forma</h1>
      <select className={champ} value={client} onChange={(e) => setClient(e.target.value)}>
        <option value="">Choisir un client</option>
        {clients.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}
      </select>
      {lignes.map((l, i) => (
        <div key={i} className="flex flex-col gap-2 rounded-lg bg-slate-800 p-3">
          <input className={champ} placeholder="Produit ou service" value={l.d} onChange={(e) => changer(i, "d", e.target.value)} />
          <label>Quantité<input className={champ} type="number" value={l.q} onChange={(e) => changer(i, "q", e.target.value)} /></label>
          <input className={champ} type="number" placeholder="Prix unitaire (F)" value={l.p} onChange={(e) => changer(i, "p", e.target.value)} />
        </div>
      ))}
      <button className="underline" onClick={() => setLignes([...lignes, vide])}>+ Ajouter une ligne</button>
      <label>Taxe (%)<input className={champ} type="number" value={taux} onChange={(e) => setTaux(e.target.value)} /></label>
      <label>Échéance<input className={champ} type="date" value={echeance} onChange={(e) => setEcheance(e.target.value)} /></label>
      <p>Hors taxe : {f(t.ht)} | Taxe : {f(t.taxe)}</p>
      <p className="text-2xl font-bold">Total : {f(t.total)}</p>
      <button className="rounded-full bg-blue-600 p-3 font-semibold" onClick={creer}>Créer la facture</button>
      <p>{message}</p>
      {liste.map((x) => (
        <div key={x.id} className="rounded-lg bg-slate-800 p-3">
          <p className="font-semibold">N° {x.numero} : {x.clients?.nom}</p>
          <p>{f(calcul(x.lignes, x.taux_taxe).total)} ({x.statut})</p><button className="mr-6 underline" onClick={() => telecharger(x)}>PDF</button>
          {x.statut === "impayee" && (
            <>
              <button className="mr-6 underline" onClick={() => statut(x.id, "payee")}>Marquer payée</button>
              <button className="underline text-red-400" onClick={() => statut(x.id, "annulee")}>Annuler la facture</button>
            </>
          )}
        </div>
      ))}
    </main>
  );
}
