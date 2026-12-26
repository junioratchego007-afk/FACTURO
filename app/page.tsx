export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 text-center">
      <h1 className="text-4xl font-bold">FACTURO</h1>
      <p className="mt-4 text-slate-300">
        Créez vos factures pro forma depuis votre téléphone. Elles ne remplacent pas la facture normalisée.
      </p>
      <a href="/connexion" className="mt-8 rounded-full bg-blue-600 px-8 py-3 font-semibold">
        Commencer
      </a>
    </main>
  );
}
