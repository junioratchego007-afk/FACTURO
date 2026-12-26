"use client";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

export default function Connexion() {
  const [email, setEmail] = useState("");
  const [mdp, setMdp] = useState("");
  const [message, setMessage] = useState("");
  const [connecte, setConnecte] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) =>
      setConnecte(data.session?.user.email ?? ""));
  }, []);

  async function inscrire() {
    const { error } = await supabase.auth.signUp({ email, password: mdp });
    setMessage(error ? error.message : "Vérifiez votre e-mail.");
  }

  async function connecter() {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password: mdp });
    setMessage(error ? error.message : "");
    if (data.user) setConnecte(data.user.email ?? "");
  }

  async function sortir() {
    await supabase.auth.signOut();
    setConnecte("");
  }

  const champ = "rounded-lg bg-white p-3 text-black";
  const bouton = "rounded-full bg-blue-600 p-3 font-semibold";

  return (
    <main className="min-h-screen bg-slate-950 text-white flex flex-col justify-center gap-4 p-6">
      <h1 className="text-3xl font-bold text-center">FACTURO</h1>
      {connecte ? (
        <>
          <p className="text-center">Connecté : {connecte}</p><a className="text-center underline" href="/clients">Mes clients</a><a className="text-center underline" href="/entreprise">Mon entreprise</a><a className="text-center underline" href="/clients">Mes clients</a><a className="text-center underline" href="/factures">Mes factures</a>
          <button className={bouton} onClick={sortir}>Se déconnecter</button>
        </>
      ) : (
        <>
          <input className={champ} type="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className={champ} type="password" placeholder="Mot de passe (8 caractères min.)" value={mdp} onChange={(e) => setMdp(e.target.value)} />
          <button className={bouton} onClick={connecter}>Se connecter</button>
          <button className="underline" onClick={inscrire}>Créer un compte</button><a className="text-center underline" href="/nouveau-mot-de-passe">Mot de passe oublié ?</a>
        </>
      )}
      <p className="text-center">{message}</p>
    </main>
  );
}
