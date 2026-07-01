import nodemailer from 'nodemailer';
import { Order } from '@prisma/client';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

export async function sendOrderConfirmationEmail(order: Order) {
  const { user, items } = order;

  const itemsList = items
    .map(
      item =>
        `${item.product.name} x${item.quantity} - $${(
          item.price * item.quantity
        ).toFixed(2)}`
    )
    .join('\n');

  const html = `
    <h1>Order Confirmation</h1>
    <p>Thank you for your order, ${user.name}!</p>
    
    <h2>Order Details</h2>
    <p>Order ID: ${order.id}</p>
    <p>Date: ${order.createdAt.toLocaleDateString()}</p>
    
    <h3>Items:</h3>
    <pre>${itemsList}</pre>
    
    <p><strong>Total: $${order.total.toFixed(2)}</strong></p>
    
    <p>We'll notify you when your order ships.</p>
  `;

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: user.email,
    subject: `Order Confirmation #${order.id}`,
    html
  });
}