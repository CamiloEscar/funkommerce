import { PrismaClient } from '@prisma/client';
import DataLoader from 'dataloader';

const prisma = new PrismaClient();

const categoryLoader = new DataLoader(async (ids: readonly string[]) => {
  const categories = await prisma.category.findMany({
    where: { id: { in: ids as string[] } },
  });
  return ids.map(id => categories.find(category => category.id === id) || null);
});

const userLoader = new DataLoader(async (ids: readonly string[]) => {
  const users = await prisma.user.findMany({
    where: { id: { in: ids as string[] } },
  });
  return ids.map(id => users.find(user => user.id === id) || null);
});

const productLoader = new DataLoader(async (ids: readonly string[]) => {
  const products = await prisma.product.findMany({
    where: { id: { in: ids as string[] } },
  });
  return ids.map(id => products.find(product => product.id === id) || null);
});

export const resolvers = {
  Query: {
    users: () => prisma.user.findMany(),
    user: (_: any, { id }: { id: string }) => prisma.user.findUnique({ where: { id } }),
    products: () => prisma.product.findMany(),
    product: (_: any, { id }: { id: string }) => prisma.product.findUnique({ where: { id } }),
    categories: () => prisma.category.findMany(),
    category: (_: any, { id }: { id: string }) => prisma.category.findUnique({ where: { id } }),
    orders: () => prisma.order.findMany(),
    order: (_: any, { id }: { id: string }) => prisma.order.findUnique({ where: { id } }),
    reviews: () => prisma.review.findMany(),
    review: (_: any, { id }: { id: string }) => prisma.review.findUnique({ where: { id } }),
  },
  Mutation: {
    createUser: (_: any, { email, name, role }: { email: string; name?: string; role?: 'USER' | 'ADMIN' }) =>
      prisma.user.create({ data: { email, name, role, externalId: `auth0|${Date.now()}` } }),
    updateUser: (_: any, { id, ...data }: { id: string; email?: string; name?: string; role?: 'USER' | 'ADMIN' }) =>
      prisma.user.update({ where: { id }, data }),
    deleteUser: async (_: any, { id }: { id: string }) => {
      await prisma.user.delete({ where: { id } });
      return true;
    },
    createProduct: (_: any, { name, description, price, stock, imageUrl, categoryId }: { name: string; description: string; price: number; stock: number; imageUrl: string; categoryId: string }) =>
      prisma.product.create({ data: { name, description, price, stock, imageUrl, categoryId } }),
    updateProduct: (_: any, { id, ...data }: { id: string; name?: string; description?: string; price?: number; stock?: number; imageUrl?: string; categoryId?: string }) =>
      prisma.product.update({ where: { id }, data }),
    deleteProduct: async (_: any, { id }: { id: string }) => {
      await prisma.product.delete({ where: { id } });
      return true;
    },
    createCategory: (_: any, { name }: { name: string }) =>
      prisma.category.create({ data: { name } }),
    updateCategory: (_: any, { id, name }: { id: string; name: string }) =>
      prisma.category.update({ where: { id }, data: { name } }),
    deleteCategory: async (_: any, { id }: { id: string }) => {
      await prisma.category.delete({ where: { id } });
      return true;
    },
    createOrder: (_: any, { userId, items, status, paymentId }: { userId: string; items: { productId: string; quantity: number }[]; status?: 'PENDING' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'; paymentId?: string }) =>
      prisma.order.create({
        data: {
          userId,
          status,
          paymentId,
          total: 0, // Calculate total based on items
          items: {
            create: items.map(item => ({
              productId: item.productId,
              quantity: item.quantity,
              price: 0, // Fetch price from product
            }))
          }
        }
      }),
    updateOrderStatus: (_: any, { id, status }: { id: string; status: 'PENDING' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' }) =>
      prisma.order.update({ where: { id }, data: { status } }),
    deleteOrder: async (_: any, { id }: { id: string }) => {
      await prisma.order.delete({ where: { id } });
      return true;
    },
    createReview: (_: any, { userId, productId, rating, comment }: { userId: string; productId: string; rating: number; comment?: string }) =>
      prisma.review.create({ data: { userId, productId, rating, comment } }),
    updateReview: (_: any, { id, ...data }: { id: string; rating?: number; comment?: string }) =>
      prisma.review.update({ where: { id }, data }),
    deleteReview: async (_: any, { id }: { id: string }) => {
      await prisma.review.delete({ where: { id } });
      return true;
    },
  },
  User: {
    orders: (parent: { id: string }) => prisma.order.findMany({ where: { userId: parent.id } }),
    reviews: (parent: { id: string }) => prisma.review.findMany({ where: { userId: parent.id } }),
  },
  Product: {
    category: (parent: { categoryId: string }) => categoryLoader.load(parent.categoryId),
    reviews: (parent: { id: string }) => prisma.review.findMany({ where: { productId: parent.id } }),
    orderItems: (parent: { id: string }) => prisma.orderItem.findMany({ where: { productId: parent.id } }),
  },
  Category: {
    products: (parent: { id: string }) => prisma.product.findMany({ where: { categoryId: parent.id } }),
  },
  Order: {
    user: (parent: { userId: string }) => userLoader.load(parent.userId),
    items: (parent: { id: string }) => prisma.orderItem.findMany({ where: { orderId: parent.id } }),
  },
  OrderItem: {
    order: (parent: { orderId: string }) => prisma.order.findUnique({ where: { id: parent.orderId } }),
    product: (parent: { productId: string }) => productLoader.load(parent.productId),
  },
  Review: {
    user: (parent: { userId: string }) => userLoader.load(parent.userId),
    product: (parent: { productId: string }) => productLoader.load(parent.productId),
  },
};