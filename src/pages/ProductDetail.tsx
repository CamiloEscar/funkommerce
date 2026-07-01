import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Star, ShoppingCart, Heart, Share2 } from 'lucide-react';
import { Product, Review } from '../types';

// Temporary mock data
const MOCK_PRODUCT: Product = {
  id: '1',
  name: 'Spider-Man No Way Home Funko Pop',
  description: 'Limited edition Spider-Man Funko Pop featuring the black and gold suit from No Way Home. This collectible figure captures every detail of the iconic costume design, making it a must-have for Marvel fans and collectors alike.',
  price: 24.99,
  stock: 15,
  imageUrl: 'https://images.unsplash.com/photo-1608278047522-58806a6ac85b',
  categoryId: '1'
};

const MOCK_REVIEWS: Review[] = [
  {
    id: '1',
    rating: 5,
    comment: 'Amazing detail and quality!',
    userId: '1',
    productId: '1',
    createdAt: new Date(),
    user: { name: 'John Doe' }
  }
];

function ProductDetail() {
  const { id } = useParams();
  const [quantity, setQuantity] = useState(1);
  const [product] = useState<Product>(MOCK_PRODUCT);
  const [reviews] = useState<Review[]>(MOCK_REVIEWS);

  const handleAddToCart = () => {
    // TODO: Implement cart functionality
    console.log('Adding to cart:', { product, quantity });
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="grid md:grid-cols-2 gap-8">
        {/* Product Image */}
        <div className="bg-white p-4 rounded-lg shadow-md">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-auto object-cover rounded-lg"
          />
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-5 h-5 ${
                    i < 4 ? 'text-yellow-400' : 'text-gray-300'
                  }`}
                  fill="currentColor"
                />
              ))}
            </div>
            <span className="text-gray-600">({reviews.length} reviews)</span>
          </div>

          <p className="text-2xl font-bold text-blue-600">
            ${product.price.toFixed(2)}
          </p>

          <p className="text-gray-600">{product.description}</p>

          <div className="flex items-center gap-4">
            <div className="flex items-center border rounded-lg">
              <button
                className="px-4 py-2 text-gray-600 hover:bg-gray-100"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
              >
                -
              </button>
              <span className="px-4 py-2 border-x">{quantity}</span>
              <button
                className="px-4 py-2 text-gray-600 hover:bg-gray-100"
                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
              >
                +
              </button>
            </div>
            <span className="text-gray-600">
              {product.stock} units available
            </span>
          </div>

          <div className="flex gap-4">
            <button
              onClick={handleAddToCart}
              className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
            >
              <ShoppingCart className="w-5 h-5" />
              Add to Cart
            </button>
            <button className="p-3 border rounded-lg hover:bg-gray-50 transition-colors">
              <Heart className="w-5 h-5" />
            </button>
            <button className="p-3 border rounded-lg hover:bg-gray-50 transition-colors">
              <Share2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-12">
        <h2 className="text-2xl font-bold mb-6">Customer Reviews</h2>
        <div className="space-y-6">
          {reviews.map(review => (
            <div key={review.id} className="bg-white p-6 rounded-lg shadow-md">
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < review.rating ? 'text-yellow-400' : 'text-gray-300'
                      }`}
                      fill="currentColor"
                    />
                  ))}
                </div>
                <span className="font-medium">{review.user.name}</span>
              </div>
              <p className="text-gray-600">{review.comment}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;