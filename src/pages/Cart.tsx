import React from 'react';
import { Trash2, ShoppingBag } from 'lucide-react';
import { useAuth0 } from '@auth0/auth0-react';
import { Product } from '../types';

// Temporary mock cart data
const MOCK_CART_ITEMS = [
  {
    product: {
      id: '1',
      name: 'Spider-Man No Way Home Funko Pop',
      description: 'Spider-Man in his black and gold suit from No Way Home',
      price: 24.99,
      stock: 15,
      imageUrl: 'https://images.unsplash.com/photo-1608278047522-58806a6ac85b',
      categoryId: '1'
    },
    quantity: 2
  }
];

function Cart() {
  const { isAuthenticated, loginWithRedirect } = useAuth0();

  const handleQuantityChange = (productId: string, newQuantity: number) => {
    // TODO: Implement quantity update logic
    console.log('Update quantity:', { productId, newQuantity });
  };

  const handleRemoveItem = (productId: string) => {
    // TODO: Implement remove item logic
    console.log('Remove item:', productId);
  };

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      loginWithRedirect();
      return;
    }
    // TODO: Implement checkout logic with MercadoPago
    console.log('Proceeding to checkout');
  };

  const subtotal = MOCK_CART_ITEMS.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const shipping = 5.99;
  const total = subtotal + shipping;

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>

      {MOCK_CART_ITEMS.length === 0 ? (
        <div className="text-center py-12">
          <ShoppingBag className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <p className="text-xl text-gray-600">Your cart is empty</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-4">
            {MOCK_CART_ITEMS.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="bg-white p-4 rounded-lg shadow-md flex gap-4"
              >
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-24 h-24 object-cover rounded"
                />
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{product.name}</h3>
                  <p className="text-gray-600 text-sm mb-2">
                    ${product.price.toFixed(2)}
                  </p>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center border rounded">
                      <button
                        className="px-3 py-1 text-gray-600 hover:bg-gray-100"
                        onClick={() =>
                          handleQuantityChange(product.id, quantity - 1)
                        }
                        disabled={quantity <= 1}
                      >
                        -
                      </button>
                      <span className="px-3 py-1 border-x">{quantity}</span>
                      <button
                        className="px-3 py-1 text-gray-600 hover:bg-gray-100"
                        onClick={() =>
                          handleQuantityChange(product.id, quantity + 1)
                        }
                        disabled={quantity >= product.stock}
                      >
                        +
                      </button>
                    </div>
                    <button
                      onClick={() => handleRemoveItem(product.id)}
                      className="text-red-500 hover:text-red-600"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md h-fit">
            <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
            <div className="space-y-2 mb-4">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>${shipping.toFixed(2)}</span>
              </div>
              <div className="border-t pt-2 font-semibold flex justify-between">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
            <button
              onClick={handleCheckout}
              className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Cart;