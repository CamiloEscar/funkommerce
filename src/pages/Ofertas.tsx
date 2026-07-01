import { useState, useEffect } from 'react'
import { Card, CardContent } from "@/components/ui/card"
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type Product = {
  id: string
  name: string
  price: number
  imageUrl: string
  description: string
  categoryId: string
  stock: number
}

type Category = {
  id: string
  name: string
}

// Simulated API call for all products
const getAllProducts = async (): Promise<Product[]> => {
  return Promise.resolve([
    {
      id: 'prod_01',
      name: "Funko POP Spider-Man",
      price: 15.99,
      imageUrl: "https://example.com/spiderman.jpg",
      description: "Funko POP de Spider-Man en pose de balanceo",
      categoryId: 'cat_01',
      stock: 50
    },
    {
      id: 'prod_02',
      name: "Funko POP Iron Man",
      price: 16.99,
      imageUrl: "https://example.com/ironman.jpg",
      description: "Funko POP de Iron Man con el traje Mark LXXXV",
      categoryId: 'cat_01',
      stock: 45
    },
    {
      id: 'prod_03',
      name: "Funko POP Thor",
      price: 15.99,
      imageUrl: "https://example.com/thor.jpg",
      description: "Funko POP de Thor con Stormbreaker",
      categoryId: 'cat_01',
      stock: 40
    },
    {
      id: 'prod_04',
      name: "Funko POP Batman",
      price: 15.99,
      imageUrl: "https://example.com/batman.jpg",
      description: "Funko POP de Batman versión clásica",
      categoryId: 'cat_02',
      stock: 55
    },
    {
      id: 'prod_05',
      name: "Funko POP Superman",
      price: 15.99,
      imageUrl: "https://example.com/superman.jpg",
      description: "Funko POP de Superman en vuelo",
      categoryId: 'cat_02',
      stock: 48
    }
  ])
}

const getCategories = async (): Promise<Category[]> => {
  return Promise.resolve([
    { id: 'cat_01', name: "Marvel" },
    { id: 'cat_02', name: "DC Comics" },
    { id: 'cat_03', name: "Disney" },
    { id: 'cat_04', name: "Anime" },
    { id: 'cat_05', name: "Star Wars" }
  ])
}

export default function Offers() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [sortBy, setSortBy] = useState<string>("price-asc")

  useEffect(() => {
    const fetchData = async () => {
      const [productsData, categoriesData] = await Promise.all([
        getAllProducts(),
        getCategories()
      ])
      setProducts(productsData)
      setCategories(categoriesData)
    }
    fetchData()
  }, [])

  // Calculate discounted price
  const getDiscountedPrice = (price: number) => {
    const discount = 15 // 15% discount on all offers
    return price * (1 - discount / 100)
  }

  // Filter and sort products
  const filteredAndSortedProducts = products
    .filter(product => selectedCategory === "all" || product.categoryId === selectedCategory)
    .sort((a, b) => {
      const discountedPriceA = getDiscountedPrice(a.price)
      const discountedPriceB = getDiscountedPrice(b.price)
      
      switch (sortBy) {
        case "price-asc":
          return discountedPriceA - discountedPriceB
        case "price-desc":
          return discountedPriceB - discountedPriceA
        default:
          return 0
      }
    })

  return (
    <div className="bg-gray-100 min-h-screen">
      <main className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-lg p-6 shadow-md mb-8">
          <h1 className="text-3xl font-bold mb-6">Ofertas especiales</h1>
          <p className="text-gray-600 mb-4">
            Descubre nuestra selección de Funkos con 15% de descuento en todos los productos.
          </p>
          
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="w-full md:w-48">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Categoría" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas las categorías</SelectItem>
                  {categories.map(category => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="w-full md:w-48">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger>
                  <SelectValue placeholder="Ordenar por" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="price-asc">Precio: Menor a Mayor</SelectItem>
                  <SelectItem value="price-desc">Precio: Mayor a Menor</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredAndSortedProducts.map((product) => (
            <Card key={product.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-4">
                <div className="relative">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-48 object-contain mb-2"
                  />
                  <span className="absolute top-0 right-0 bg-red-500 text-white px-2 py-1 rounded-bl text-sm font-semibold">
                    15% OFF
                  </span>
                </div>
                <h3 className="font-semibold text-lg mb-1 line-clamp-2">{product.name}</h3>
                <div className="space-y-1">
                  <p className="text-xl text-[#3483fa]">
                    ${getDiscountedPrice(product.price).toFixed(2)}
                  </p>
                  <p className="text-sm line-through text-gray-500">
                    ${product.price.toFixed(2)}
                  </p>
                  <p className="text-sm text-green-600">Envío gratis</p>
                  {product.stock < 50 && (
                    <p className="text-sm text-orange-500">
                      ¡Últimas {product.stock} unidades!
                    </p>
                  )}
                </div>
                <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                  {product.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredAndSortedProducts.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500">No se encontraron productos con los filtros seleccionados.</p>
          </div>
        )}
      </main>
    </div>
  )
}