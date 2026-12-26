"use client";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

export default function MotDePasse() {
  const [session, setSession] = useState(false);
  const [valeur, setValeur] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(!!data.session));
  }, []);

  async function valider() {
    const { error } = session
      ? await supabase.auth.updateUser({ password: valeur })
      : await supabase.auth.resetPasswordForEmail(valeur, {
          redirectTo: window.location.origin + "/nouveau-mot-de-passe",
        });
    setMessage(error ? error.message : session ? "Mot de passe modifié." : "Vérifiez votre e-mail.");
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white flex flex-col justify-center gap-4 p-6">
      <h1 className="text-2xl font-bold">{session ? "Nouveau mot de passe" : "Mot de passe oublié"}</h1>
      <input className="rounded-lg bg-white p-3 text-black" type={session ? "password" : "email"}
        placeholder={session ? "8 caractères minimum" : "Votre e-mail"}
        value={valeur} onChange={(e) => setValeur(e.target.value)} />
      <button className="rounded-full bg-blue-600 p-3 font-semibold" onClick={valider}>Valider</button>
      <p>{message}</p>
      <a className="underline" href="/connexion">Retour à la connexion</a>
    </main>
  );
}
