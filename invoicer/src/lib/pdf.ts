import puppeteer from "puppeteer";
import { renderToStaticMarkup } from "react-dom/server";
import { InvoiceView, type InvoiceWithRelations } from "@/components/invoices/invoice-view";

export function renderInvoiceHtml(invoice: InvoiceWithRelations) {
  return `<!DOCTYPE html>
  <html lang="en">
    <head>
      <meta charSet="utf-8" />
      <title>${invoice.number}</title>
      <style>body{margin:0;padding:0;background:white;}</style>
    </head>
    <body>${renderToStaticMarkup(<InvoiceView invoice={invoice} />)}</body>
  </html>`;
}

export async function generateInvoicePdf(invoice: InvoiceWithRelations) {
  const browser = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(renderInvoiceHtml(invoice), {
      waitUntil: "networkidle0",
    });
    const pdf = await page.pdf({ format: "A4", printBackground: true });
    return pdf;
  } finally {
    await browser.close();
  }
}
