import nodemailer from "nodemailer";
import type { IOrder } from "@/models/Order";

function getTransporter() {
  const { EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASSWORD } = process.env;
  if (!EMAIL_HOST || !EMAIL_USER || !EMAIL_PASSWORD) {
    return null;
  }
  return nodemailer.createTransport({
    host: EMAIL_HOST,
    port: Number(EMAIL_PORT) || 587,
    secure: false,
    auth: { user: EMAIL_USER, pass: EMAIL_PASSWORD },
  });
}

export async function sendOrderConfirmationEmail(order: IOrder) {
  const transporter = getTransporter();
  if (!transporter) return;

  const from = process.env.EMAIL_FROM || process.env.EMAIL_USER;
  const itemsHtml = order.items
    .map(
      (item) =>
        `<tr><td style="padding:4px 8px;">${item.name} x${item.qty}</td><td style="padding:4px 8px;text-align:right;">$${(item.price * item.qty).toFixed(2)}</td></tr>`
    )
    .join("");

  const html = `
    <div style="font-family:sans-serif;color:#3a2a1a;max-width:480px;margin:0 auto;">
      <h2>Thank you for your order, ${order.customerInfo.firstName}!</h2>
      <p>Your order number is <strong>${order.orderNumber}</strong>.</p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0;">
        ${itemsHtml}
      </table>
      <p>Subtotal: $${order.subtotal.toFixed(2)}<br/>
      Discount: -$${order.discount.toFixed(2)}<br/>
      Shipping: $${order.shipping.toFixed(2)}<br/>
      HST: $${order.tax.toFixed(2)}<br/>
      <strong>Total: $${order.total.toFixed(2)}</strong></p>
      <p>Shipping to:<br/>
      ${order.shippingAddress.address}${order.shippingAddress.apartment ? ", " + order.shippingAddress.apartment : ""}<br/>
      ${order.shippingAddress.city}, ${order.shippingAddress.province} ${order.shippingAddress.postalCode}</p>
      <p>We'll be in touch with updates on your order.</p>
      <p>— SUNN Foods</p>
    </div>
  `;

  await transporter.sendMail({
    from,
    to: order.customerInfo.email,
    bcc: process.env.EMAIL_USER,
    subject: `Order Confirmation - ${order.orderNumber}`,
    html,
  });
}
