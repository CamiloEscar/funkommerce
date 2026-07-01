import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Card, CardContent } from "@/components/ui/card"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"

// Types for our data
type Product = {
  id: string
  name: string
  price: number
  imageUrl: string
  description: string
}

type Category = {
  id: string
  name: string
}

// Simulated API calls usando los datos de nuestra base de datos
const getFeaturedProducts = (): Promise<Product[]> => {
  return Promise.resolve([
    { 
      id: 'prod_01',
      name: "Funko POP Spider-Man",
      price: 15.99,
      imageUrl: "https://example.com/spiderman.jpg",
      description: "Funko POP de Spider-Man en pose de balanceo"
    },
    { 
      id: 'prod_02',
      name: "Funko POP Iron Man",
      price: 16.99,
      imageUrl: "https://example.com/ironman.jpg",
      description: "Funko POP de Iron Man con el traje Mark LXXXV"
    },
    { 
      id: 'prod_03',
      name: "Funko POP Thor",
      price: 15.99,
      imageUrl: "https://example.com/thor.jpg",
      description: "Funko POP de Thor con Stormbreaker"
    },
    { 
      id: 'prod_04',
      name: "Funko POP Batman",
      price: 15.99,
      imageUrl: "https://example.com/batman.jpg",
      description: "Funko POP de Batman versión clásica"
    }
  ])
}

const getOffers = (): Promise<Product[]> => {
  return Promise.resolve([
    {
      id: 'prod_08',
      name: "Funko POP Naruto",
      price: 16.99,
      imageUrl: "https://example.com/naruto.jpg",
      description: "Funko POP de Naruto Uzumaki"
    },
    {
      id: 'prod_09',
      name: "Funko POP Goku",
      price: 16.99,
      imageUrl: "https://example.com/goku.jpg",
      description: "Funko POP de Goku Super Saiyan"
    },
    {
      id: 'prod_10',
      name: "Funko POP Baby Yoda",
      price: 17.99,
      imageUrl: "https://example.com/grogu.jpg",
      description: "Funko POP de Grogu (Baby Yoda)"
    }
  ])
}

const getCategories = (): Promise<Category[]> => {
  return Promise.resolve([
    { id: 'cat_01', name: "Marvel" },
    { id: 'cat_02', name: "DC Comics" },
    { id: 'cat_03', name: "Disney" },
    { id: 'cat_04', name: "Anime" },
    { id: 'cat_05', name: "Star Wars" }
  ])
}

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([])
  const [offers, setOffers] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])

  useEffect(() => {
    const fetchData = async () => {
      const [productsData, offersData, categoriesData] = await Promise.all([
        getFeaturedProducts(),
        getOffers(),
        getCategories()
      ])
      setFeaturedProducts(productsData)
      setOffers(offersData)
      setCategories(categoriesData)
    }
    fetchData()
  }, [])

  // Calcular precios con descuento (simulado)
  const getDiscountedPrice = (price: number) => {
    const discount = 15 // 15% de descuento en ofertas
    return price * (1 - discount / 100)
  }

  return (
    <div className="bg-gray-100 min-h-screen">
      <main className="container mx-auto px-4 py-8">
        <section className="mb-8">
          <Carousel>
            <CarouselContent>
              {[1, 2, 3].map((_, index) => (
                <CarouselItem key={index}>
                  <img
                    src={`/funkoHome/funko_1.jpeg?height=400&width=1200&text=Promo+${index + 1}`}
                    alt={`Promotion ${index + 1}`}
                    className="w-full h-[400px] object-cover rounded-lg"
                  />
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        </section>

        <section className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-semibold">Productos destacados</h2>
            <Link to="/products" className="text-[#3483fa] hover:underline flex items-center">
              Ver más <ChevronRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {featuredProducts.map((product) => (
              <Card key={product.id}>
                <CardContent className="p-4">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-48 object-contain mb-2"
                  />
                  <h3 className="font-semibold text-lg mb-1 line-clamp-2">{product.name}</h3>
                  <p className="text-xl text-[#3483fa]">${product.price.toFixed(2)}</p>
                  <p className="text-sm text-green-600">Envío gratis</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="mb-8 bg-white rounded-lg p-6 shadow-md">
          <h2 className="text-2xl font-semibold mb-4">Ofertas</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {offers.map((offer) => (
              <Card key={offer.id}>
                <CardContent className="p-4">
                  <img
                    src={offer.imageUrl}
                    alt={offer.name}
                    className="w-full h-48 object-contain mb-2"
                  />
                  <h3 className="font-semibold text-lg mb-1 line-clamp-2">{offer.name}</h3>
                  <div className="flex items-center">
                    <p className="text-xl text-[#3483fa]">${getDiscountedPrice(offer.price).toFixed(2)}</p>
                    <span className="ml-2 text-sm text-green-600">15% OFF</span>
                  </div>
                  <p className="text-sm line-through text-gray-500">${offer.price.toFixed(2)}</p>
                  <p className="text-sm text-green-600">Envío gratis</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">Categorías populares</h2>
          <div className="grid grid-cols-3 md:grid-cols-5 gap-4">
            {categories.map((category) => (
              <Link key={category.id} to={`/category/${category.id}`}>
                <Card className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4 flex flex-col items-center">
                    <img
                      src="/funkoHome/funko_1.jpeg"
                      alt={category.name}
                      className="w-16 h-16 object-contain mb-2"
                    />
                    <span className="text-sm text-center">{category.name}</span>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-lg p-6 shadow-md">
          <h2 className="text-2xl font-semibold mb-4">Descubre FunkoMarket</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4 flex items-center">
                <img
                  src="/funkoHome/funko_1.jpeg?height=50&width=50&text=🚚"
                  alt="Free Shipping"
                  className="w-[50px] h-[50px] mr-4"
                />
                <div>
                  <h3 className="font-semibold">Envío gratis en miles de productos</h3>
                  <p className="text-sm text-gray-600">En compras desde $299</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 flex items-center">
                <img
                  src="/funkoHome/funko_1.jpeg?height=50&width=50&text=💳"
                  alt="Payment Methods"
                  className="w-[50px] h-[50px] mr-4"
                />
                <div>
                  <h3 className="font-semibold">Paga con tarjeta o en efectivo</h3>
                  <p className="text-sm text-gray-600">Tienes múltiples opciones de pago</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 flex items-center">
                <img
                  src="/funkoHome/funko_1.jpeg?height=50&width=50&text=🛡️"
                  alt="Secure Shopping"
                  className="w-[50px] h-[50px] mr-4"
                />
                <div>
                  <h3 className="font-semibold">Compra protegida</h3>
                  <p className="text-sm text-gray-600">Recibe el producto que esperabas o te devolvemos tu dinero</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
    </div>
  )
}