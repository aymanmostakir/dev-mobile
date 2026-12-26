// Génération des PDF (facture et rapport) avec Expo Print, puis partage.
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { money, day, hour, invoiceNumber, periods } from "../utils/sales";

// Échappe le texte saisi par l'utilisateur avant de l'insérer dans le HTML.
const esc = (text) =>
  String(text).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );
const page = (title, body) => `<!DOCTYPE html><html><head><meta charset="utf-8">
<style>
  body { font-family: Helvetica, Arial, sans-serif; color: #142f35; padding: 32px; }
  h1 { color: #096652; margin: 0 0 4px; }
  .muted { color: #496361; }
  table { width: 100%; border-collapse: collapse; margin-top: 18px; }
  th, td { text-align: left; padding: 8px; border-bottom: 1px solid #dee7e4; }
  th { background: #e2eeea; }
  .right { text-align: right; }
  .total td { font-weight: bold; font-size: 18px; border: none; }
</style><title>${esc(title)}</title></head><body>${body}</body></html>`;

export function invoiceHtml(store, sale) {
  const rows = sale.lines
    .map(
      (l) => `<tr><td>${esc(l.name)}</td><td class="right">${l.quantity}</td>
      <td class="right">${money(l.price)}</td>
      <td class="right">${money(l.price * l.quantity)}</td></tr>`,
    )
    .join("");
  return page(
    "Facture " + invoiceNumber(sale),
    `<h1>${esc(store || "Mon commerce")}</h1>
    <p class="muted">Facture n° ${invoiceNumber(sale)} · ${day(sale.date)} à ${hour(sale.date)}</p>
    <table><tr><th>Article</th><th class="right">Qté</th><th class="right">Prix unitaire</th><th class="right">Montant</th></tr>
    ${rows}
    <tr class="total"><td colspan="3">Total payé</td><td class="right">${money(sale.total)}</td></tr></table>`,
  );
}

export function reportHtml(store, period, r) {
  const sales = r.sales
    .map(
      (s) => `<tr><td>${invoiceNumber(s)}</td><td>${day(s.date)}</td>
      <td class="right">${money(s.total)}</td></tr>`,
    )
    .join("");
  const expenses = r.expenses
    .map(
      (e) => `<tr><td>${esc(e.label)}${e.purchase ? " (achat)" : ""}</td>
      <td>${day(e.date)}</td><td class="right">${money(e.amount)}</td></tr>`,
    )
    .join("");
  return page(
    "Rapport",
    `<h1>Rapport · ${esc(store || "Mon commerce")}</h1>
    <p class="muted">Période : ${periods[period]} · édité le ${day(new Date())}</p>
    <table>
      <tr><td>Ventes (${r.sales.length})</td><td class="right">${money(r.revenue)}</td></tr>
      <tr><td>Coût des articles vendus</td><td class="right">− ${money(r.cost)}</td></tr>
      <tr><td>Dépenses hors achats</td><td class="right">− ${money(r.charges)}</td></tr>
      <tr class="total"><td>Résultat estimé</td><td class="right">${money(r.result)}</td></tr>
      <tr><td class="muted">Achats de marchandises (non déduits)</td><td class="right muted">${money(r.purchases)}</td></tr>
    </table>
    <h3>Ventes</h3><table><tr><th>Facture</th><th>Date</th><th class="right">Total</th></tr>${sales}</table>
    <h3>Dépenses</h3><table><tr><th>Libellé</th><th>Date</th><th class="right">Montant</th></tr>${expenses}</table>`,
  );
}

// Crée le fichier PDF puis ouvre la feuille de partage du téléphone.
export async function sharePdf(html) {
  const { uri } = await Print.printToFileAsync({ html });
  if (!(await Sharing.isAvailableAsync()))
    throw Error("Le partage n’est pas disponible sur cet appareil.");
  await Sharing.shareAsync(uri, {
    mimeType: "application/pdf",
    UTI: "com.adobe.pdf",
    dialogTitle: "Partager le PDF",
  });
}
