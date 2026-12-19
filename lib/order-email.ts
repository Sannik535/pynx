import "server-only";

type OrderMailItem = { productName: string; quantity: number; lineTotal: string | number };
type OrderMail = { to: string; customerName: string; orderNumber: string; publicToken?: string; total?: string | number; items?: OrderMailItem[] };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
const money = (value: string | number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(Number(value));

async function sendEmail(to: string, subject: string, html: string, text: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.ORDER_EMAIL_FROM;
  if (!apiKey || !from) return false;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject, html, text, ...(process.env.STORE_SUPPORT_EMAIL ? { reply_to: process.env.STORE_SUPPORT_EMAIL } : {}) }),
      signal: AbortSignal.timeout(7000),
    });
    if (!response.ok) console.error("Order email provider returned status", response.status);
    return response.ok;
  } catch {
    console.error("Order email delivery failed.");
    return false;
  }
}

export async function sendOrderConfirmationEmail(order: OrderMail) {
  const name = escapeHtml(order.customerName);
  const orderUrl = process.env.APP_PUBLIC_URL && order.publicToken
    ? `${process.env.APP_PUBLIC_URL.replace(/\/$/, "")}/order-confirmation/${encodeURIComponent(order.publicToken)}`
    : "";
  const rows = (order.items ?? []).map((item) => `<tr><td style="padding:10px 0;border-bottom:1px solid #e2e8f0">${escapeHtml(item.productName)} × ${item.quantity}</td><td style="padding:10px 0;border-bottom:1px solid #e2e8f0;text-align:right">${money(item.lineTotal)}</td></tr>`).join("");
  const textItems = (order.items ?? []).map((item) => `${item.productName} × ${item.quantity}: ${money(item.lineTotal)}`).join("\n");
  const html = `<div style="font-family:Arial,sans-serif;color:#0f172a;max-width:600px;margin:auto"><p style="color:#2563eb;font-weight:bold">PYNX</p><h1>Thanks for your order, ${name}.</h1><p>We received order <strong>${escapeHtml(order.orderNumber)}</strong>. Payment is cash on delivery.</p><table style="width:100%;border-collapse:collapse">${rows}</table><p style="text-align:right;font-size:18px"><strong>Total: ${money(order.total ?? 0)}</strong></p>${orderUrl ? `<p><a href="${escapeHtml(orderUrl)}" style="display:inline-block;background:#2563eb;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none">View your order</a></p>` : ""}<p style="color:#64748b;font-size:13px">Need help? Reply to this email or contact ${escapeHtml(process.env.STORE_SUPPORT_EMAIL ?? "PYNX support")}.</p></div>`;
  return sendEmail(order.to, `PYNX order confirmed: ${order.orderNumber}`, html, `Thanks for your order, ${order.customerName}.\nOrder ${order.orderNumber}\nPayment: cash on delivery\n${textItems}\nTotal: ${money(order.total ?? 0)}${orderUrl ? `\nView order: ${orderUrl}` : ""}`);
}

export async function sendOrderStatusEmail(order: Pick<OrderMail, "to" | "customerName" | "orderNumber"> & { status: string }) {
  const name = escapeHtml(order.customerName);
  const status = escapeHtml(order.status.toLowerCase());
  const html = `<div style="font-family:Arial,sans-serif;color:#0f172a;max-width:600px;margin:auto"><p style="color:#2563eb;font-weight:bold">PYNX</p><h1>Order update</h1><p>Hi ${name}, order <strong>${escapeHtml(order.orderNumber)}</strong> is now <strong>${status}</strong>.</p><p>Payment remains cash on delivery. Contact ${escapeHtml(process.env.STORE_SUPPORT_EMAIL ?? "PYNX support")} if you need help.</p></div>`;
  return sendEmail(order.to, `PYNX order update: ${order.orderNumber}`, html, `Hi ${order.customerName}, order ${order.orderNumber} is now ${order.status.toLowerCase()}. Payment remains cash on delivery.`);
}
