import { jsPDF } from "jspdf";
import { supabase } from "./supabase";

const f = (n: number) => n.toLocaleString("fr-FR").replace(/\s/g, " ") + " F";

export async function telecharger(x: any) {
  const { data: e } = await supabase.from("entreprises").select("nom, telephone, ifu").maybeSingle();
  if (!e) return window.alert("Remplissez d'abord Mon entreprise.");
  const doc = new jsPDF();
  let y = 20;
  const ecrire = (texte: string, taille = 11) => {
    doc.setFontSize(taille);
    for (const l of doc.splitTextToSize(texte, 180)) {
      if (y > 280) { doc.addPage(); y = 20; }
      doc.text(l, 15, y);
      y += taille * 0.6;
    }
  };
  ecrire(e.nom, 18);
  if (e.telephone) ecrire("Tél : " + e.telephone);
  if (e.ifu) ecrire("IFU : " + e.ifu);
  y += 6;
  ecrire("FACTURE PRO FORMA N° " + x.numero, 16);
  ecrire("Document non normalisé - Ne vaut pas facture définitive"); ecrire("Ne peut servir de justificatif comptable ou fiscal");
  if (x.statut === "annulee") ecrire("ANNULÉE", 16);
  ecrire("Date : " + x.date_emission.split("-").reverse().join("/"));
  if (x.echeance) ecrire("Échéance : " + x.echeance.split("-").reverse().join("/"));
  y += 6;
  ecrire("Client : " + x.clients.nom);
  if (x.clients.telephone) ecrire("Tél : " + x.clients.telephone);
  y += 6;
  let somme = 0;
  for (const l of x.lignes) {
    const m = Number(l.q) * Number(l.p);
    somme += m;
    ecrire(l.d + " : " + l.q + " x " + f(Number(l.p)) + " = " + f(m));
  }
  const ht = Math.round(somme);
  const taxe = Math.round((ht * Number(x.taux_taxe)) / 100);
  y += 6;
  ecrire("Hors taxe : " + f(ht));
  ecrire("Taxe (" + x.taux_taxe + " %) : " + f(taxe));
  ecrire("TOTAL : " + f(ht + taxe), 16);
  doc.save("facture-" + x.numero + ".pdf");
}
