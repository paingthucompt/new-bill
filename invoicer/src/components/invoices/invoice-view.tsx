import type { Prisma } from "@prisma/client";
import { Currency } from "@prisma/client";
import { formatMMK, formatTHB } from "@/lib/format";

export type InvoiceWithRelations = Prisma.InvoiceGetPayload<{
  include: {
    client: true;
    items: true;
  };
}>;

type InvoiceViewProps = {
  invoice: InvoiceWithRelations;
  locale?: string;
};

export function InvoiceView({ invoice }: InvoiceViewProps) {
  const netCurrencyLabel = invoice.currency === "MMK" ? "MMK" : "THB";
  const netValue = invoice.currency === "MMK"
    ? invoice.netMMK ?? 0
    : invoice.netTHB ?? 0;

  const thbTotals = [
    { label: "Gross", value: formatTHB(Number(invoice.grossTHB)) },
    { label: "Fee", value: formatTHB(Number(invoice.feeTHB)) },
    { label: "Net", value: formatTHB(Number(invoice.netTHB)) },
  ];

  return (
    <div
      style={{
        fontFamily: "Helvetica, Arial, sans-serif",
        color: "#1a1a1a",
        background: "linear-gradient(135deg, rgba(76, 201, 240, 0.05), rgba(153, 102, 255, 0.08))",
        minHeight: "100%",
        padding: "48px",
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: "0",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: 0.08,
          fontSize: "72px",
          fontWeight: 700,
          letterSpacing: "0.5rem",
        }}
      >
        PAING THU
      </div>

      <div
        style={{
          position: "relative",
          background: "rgba(255,255,255,0.88)",
          borderRadius: "16px",
          padding: "40px",
          boxShadow: "0 20px 70px rgba(15, 23, 42, 0.15)",
        }}
      >
        <header style={{ display: "flex", justifyContent: "space-between", marginBottom: "32px" }}>
          <div>
            <h1 style={{ fontSize: "28px", fontWeight: 700, margin: 0 }}>Invoice · ငွေပေးချေမှုစာရင်း</h1>
            <p style={{ margin: "4px 0", color: "#475569" }}>{invoice.number}</p>
            <p style={{ margin: "4px 0", color: "#475569" }}>Period · ကာလ: {invoice.period}</p>
          </div>
          <div style={{ textAlign: "right", fontSize: "12px", color: "#475569" }}>
            <p>Paing Thu Co., Ltd.</p>
            <p>+95 9 123 456 789</p>
            <p>Yangon · Bangkok</p>
            <p>hello@paingthu.dev</p>
          </div>
        </header>

        <section style={{ display: "flex", gap: "24px", marginBottom: "32px" }}>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: "14px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "8px" }}>
              Bill to · ပေးရမည့်ဖက်
            </h2>
            <div style={{ background: "rgba(59,130,246,0.08)", borderRadius: "12px", padding: "16px" }}>
              <p style={{ fontSize: "18px", fontWeight: 600, margin: 0 }}>{invoice.client.name}</p>
              <p style={{ margin: "4px 0", color: "#475569" }}>{invoice.client.address ?? "—"}</p>
              <p style={{ margin: "4px 0", color: "#475569" }}>{invoice.client.city ?? ""} {invoice.client.country ?? ""}</p>
              <p style={{ margin: "4px 0", color: "#475569" }}>Tax ID · အခွန်အမှတ်: {invoice.client.taxId ?? "—"}</p>
            </div>
          </div>
          <div style={{ flexBasis: "240px" }}>
            <h2 style={{ fontSize: "14px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "8px" }}>
              Summary · အကျဉ်းချုပ်
            </h2>
            <div style={{
              borderRadius: "12px",
              border: "1px solid rgba(15,23,42,0.1)",
              padding: "16px",
              display: "grid",
              gap: "8px",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 600, fontSize: "18px" }}>
                <span>Total net · စုစုပေါင်း</span>
                <span>
                  {invoice.currency === Currency.MMK
                    ? formatMMK(Number(netValue))
                    : formatTHB(Number(netValue))}
                </span>
              </div>
              <p style={{ margin: 0, fontSize: "12px", color: "#475569" }}>
                Currency preference · ငွေကြေးရွေးချယ်မှု: {invoice.currency}
              </p>
              {invoice.currency === Currency.MMK && invoice.netMMK ? (
                <p style={{ margin: 0, fontSize: "12px", color: "#475569" }}>
                  Rate · အပြန်အလှန်နှုန်း {invoice.rateTHBtoMMK?.toString()}
                </p>
              ) : null}
            </div>
          </div>
        </section>

        <section style={{ marginBottom: "32px" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", overflow: "hidden", borderRadius: "12px" }}>
            <thead>
              <tr style={{ background: "rgba(15,23,42,0.85)", color: "white" }}>
                <th style={{ textAlign: "left", padding: "12px" }}>Source · ရင်းမြစ်</th>
                <th style={{ textAlign: "right", padding: "12px" }}>Gross THB</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item) => (
                <tr key={item.id} style={{ background: "rgba(255,255,255,0.9)", borderBottom: "1px solid rgba(15,23,42,0.08)" }}>
                  <td style={{ padding: "12px", fontWeight: 500 }}>{item.description}</td>
                  <td style={{ padding: "12px", textAlign: "right" }}>{formatTHB(Number(item.totalTHB))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section style={{ display: "flex", gap: "24px" }}>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: "14px", fontWeight: 600, marginBottom: "8px" }}>THB Breakdown · အသေးစိတ်</h3>
            <div style={{ borderRadius: "12px", border: "1px solid rgba(15,23,42,0.08)", padding: "16px", display: "grid", gap: "8px" }}>
              {thbTotals.map((row) => (
                <div key={row.label} style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}>
                  <span>{row.label}</span>
                  <span>{row.value}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ flexBasis: "260px" }}>
            <h3 style={{ fontSize: "14px", fontWeight: 600, marginBottom: "8px" }}>Payment · ငွေပေးချေမှု</h3>
            <div style={{ borderRadius: "12px", background: "rgba(16,185,129,0.12)", padding: "16px", fontSize: "14px" }}>
              <p style={{ margin: "0 0 8px 0", fontWeight: 600 }}>Bank transfer</p>
              <p style={{ margin: 0 }}>KBZ Bank · 0123-456789</p>
              <p style={{ margin: 0 }}>Paing Thu Co., Ltd.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
