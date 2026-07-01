export interface Product {
  category: any;
  discount: any;
  freeShipping: any;
  rating: any;
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string;
  categoryId: string;
}

export interface Category {
  id: string;
  name: string;
}

export interface Review {
  id: string;
  rating: number;
  comment?: string;
  userId: string;
  productId: string;
  createdAt: Date;
  user: {
    name: string;
  };
}