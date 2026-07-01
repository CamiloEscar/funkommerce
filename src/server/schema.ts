import { gql } from 'apollo-server-express';

export const typeDefs = gql`
  type User {
    id: ID!
    externalId: String!
    email: String!
    name: String
    role: Role!
    orders: [Order!]!
    reviews: [Review!]!
    createdAt: String!
    updatedAt: String!
  }

  type Product {
    id: ID!
    name: String!
    description: String!
    price: Float!
    stock: Int!
    imageUrl: String!
    category: Category!
    reviews: [Review!]!
    orderItems: [OrderItem!]!
    createdAt: String!
    updatedAt: String!
  }

  type Category {
    id: ID!
    name: String!
    products: [Product!]!
  }

  type Order {
    id: ID!
    user: User!
    items: [OrderItem!]!
    status: OrderStatus!
    total: Float!
    paymentId: String
    createdAt: String!
    updatedAt: String!
  }

  type OrderItem {
    id: ID!
    order: Order!
    product: Product!
    quantity: Int!
    price: Float!
  }

  type Review {
    id: ID!
    rating: Int!
    comment: String
    user: User!
    product: Product!
    createdAt: String!
  }

  enum Role {
    USER
    ADMIN
  }

  enum OrderStatus {
    PENDING
    PAID
    SHIPPED
    DELIVERED
    CANCELLED
  }

  type Query {
    users: [User!]!
    user(id: ID!): User
    products: [Product!]!
    product(id: ID!): Product
    categories: [Category!]!
    category(id: ID!): Category
    orders: [Order!]!
    order(id: ID!): Order
    reviews: [Review!]!
    review(id: ID!): Review
  }

  type Mutation {
    createUser(email: String!, name: String, role: Role): User!
    updateUser(id: ID!, email: String, name: String, role: Role): User!
    deleteUser(id: ID!): Boolean!

    createProduct(name: String!, description: String!, price: Float!, stock: Int!, imageUrl: String!, categoryId: ID!): Product!
    updateProduct(id: ID!, name: String, description: String, price: Float, stock: Int, imageUrl: String, categoryId: ID): Product!
    deleteProduct(id: ID!): Boolean!

    createCategory(name: String!): Category!
    updateCategory(id: ID!, name: String!): Category!
    deleteCategory(id: ID!): Boolean!

    createOrder(userId: ID!, items: [OrderItemInput!]!, status: OrderStatus, paymentId: String): Order!
    updateOrderStatus(id: ID!, status: OrderStatus!): Order!
    deleteOrder(id: ID!): Boolean!

    createReview(userId: ID!, productId: ID!, rating: Int!, comment: String): Review!
    updateReview(id: ID!, rating: Int, comment: String): Review!
    deleteReview(id: ID!): Boolean!
  }

  input OrderItemInput {
    productId: ID!
    quantity: Int!
  }
`;