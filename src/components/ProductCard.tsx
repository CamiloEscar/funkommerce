import { Link } from 'react-router-dom'
import { ShoppingCart, Star, Truck } from 'lucide-react'
import { Product } from '../types'
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

interface ProductCardProps {
  product: Product
  onAddToCart: (product: Product) => void
}

export default function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const discountedPrice = product.discount
    ? product.price * (1 - product.discount / 100)
    : product.price

  return (
    <Card className="overflow-hidden transition-all hover:shadow-lg">
      <CardContent className="p-0">
        <Link to={`/product/${product.id}`} className="block">
          <div className="relative">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-48 object-cover"
            />
            {product.discount && (
              <Badge className="absolute top-2 left-2 bg-green-500">
                {product.discount}% OFF
              </Badge>
            )}
          </div>
          <div className="p-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-2 hover:text-[#3483fa]">
              {product.name}
            </h3>
            <div className="flex items-baseline mb-2">
              <span className="text-2xl font-bold text-gray-900">
                ${discountedPrice.toFixed(2)}
              </span>
              {product.discount && (
                <span className="ml-2 text-sm line-through text-gray-500">
                  ${product.price.toFixed(2)}
                </span>
              )}
            </div>
            {product.freeShipping && (
              <div className="flex items-center text-green-600 text-sm mb-2">
                <Truck className="w-4 h-4 mr-1" />
                Envío gratis
              </div>
            )}
            <div className="flex items-center mb-2">
              <Star className="w-4 h-4 text-yellow-400 fill-current" />
              <span className="ml-1 text-sm text-gray-600">{product.rating.toFixed(1)}</span>
            </div>
            <p className="text-gray-600 text-sm mb-4 line-clamp-2">
              {product.description}
            </p>
          </div>
        </Link>
        <div className="px-4 pb-4">
          <Button
            onClick={() => onAddToCart(product)}
            className="w-full bg-[#3483fa] hover:bg-[#2968c8] text-white"
          >
            <ShoppingCart className="w-5 h-5 mr-2" />
            Agregar al carrito
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}