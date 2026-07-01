import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import mercadopago from 'mercadopago';
import { isAdmin } from '../middleware/isAdmin';
import { sendOrderConfirmationEmail } from '../services/email';

const router = Router();
const prisma = new PrismaClient();

// Order validation schema
const orderItemSchema = z.object({
  productId: z.string(),
  quantity: z.number().int().positive()
});

const orderSchema = z.object({
  items: z.array(orderItemSchema)
});

// Get user orders
router.get('/my-orders', async (req, res) => {
  const userId = req.user.sub;

  const orders = await prisma.order.findMany({
    where: { userId },
    include: {
      items: {
        include: {
          product: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  res.json(orders);
});

// Create order and generate payment
router.post('/', async (req, res) => {
  const userId = req.user.sub;

  try {
    const { items } = orderSchema.parse(req.body);

    // Calculate total and validate stock
    let total = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId }
      });

      if (!product) {
        return res.status(400).json({ error: `Product ${item.productId} not found` });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({ error: `Insufficient stock for ${product.name}` });
      }

      total += product.price * item.quantity;
      orderItems.push({
        productId: item.productId,
        quantity: item.quantity,
        price: product.price
      });
    }

    // Create order
    const order = await prisma.order.create({
      data: {
        userId,
        total,
        items: {
          create: orderItems
        }
      },
      include: {
        items: {
          include: {
            product: true
          }
        }
      }
    });

    // Create MercadoPago preference
    const preference = {
      items: order.items.map(item => ({
        title: item.product.name,
        unit_price: item.price,
        quantity: item.quantity
      })),
      external_reference: order.id,
      back_urls: {
        success: `${process.env.FRONTEND_URL}/order/success`,
        failure: `${process.env.FRONTEND_URL}/order/failure`
      }
    };

    const response = await mercadopago.preferences.create(preference);

    res.json({
      order,
      paymentUrl: response.body.init_point
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    throw error;
  }
});

// MercadoPago webhook
router.post('/webhook', async (req, res) => {
  const { type, data } = req.body;

  if (type === 'payment') {
    const payment = await mercadopago.payment.findById(data.id);
    const orderId = payment.external_reference;

    if (payment.status === 'approved') {
      const order = await prisma.order.update({
        where: { id: orderId },
        data: { status: 'PAID' },
        include: {
          user: true,
          items: {
            include: {
              product: true
            }
          }
        }
      });

      // Update product stock
      for (const item of order.items) {
        await prisma.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity
            }
          }
        });
      }

      // Send confirmation email
      await sendOrderConfirmationEmail(order);
    }
  }

  res.status(200).send();
});

// Get all orders (admin only)
router.get('/', isAdmin, async (req, res) => {
  const orders = await prisma.order.findMany({
    include: {
      user: true,
      items: {
        include: {
          product: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  res.json(orders);
});

// Update order status (admin only)
router.patch('/:id/status', isAdmin, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const order = await prisma.order.update({
    where: { id },
    data: { status },
    include: {
      user: true,
      items: {
        include: {
          product: true
        }
      }
    }
  });

  res.json(order);
});

export default router;