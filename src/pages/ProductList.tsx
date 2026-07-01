import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal } from 'lucide-react'
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"

type Product = {
  id: string
  name: string
  description: string
  price: number
  stock: number
  imageUrl: string
  categoryId: string
  category: {
    name: string
  }
}

type Category = {
  id: string
  name: string
}

const getProducts = async (_filters: any): Promise<Product[]> => {
  // Simulación de productos desde la base de datos
  return Promise.resolve([
    {
      id: 'prod_01',
      name: "Funko POP Spider-Man",
      description: "Funko POP de Spider-Man en pose de balanceo",
      price: 15.99,
      stock: 50,
      imageUrl: "https://example.com/spiderman.jpg",
      categoryId: "cat_01",
      category: { name: "Marvel" }
    },
    {
      id: 'prod_02',
      name: "Funko POP Iron Man",
      description: "Funko POP de Iron Man con el traje Mark LXXXV",
      price: 16.99,
      stock: 45,
      imageUrl: "https://example.com/ironman.jpg",
      categoryId: "cat_01",
      category: { name: "Marvel" }
    },
    // ... más productos de la base de datos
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

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [priceRange, setPriceRange] = useState([0, 100])
  const [sortBy, setSortBy] = useState('featured')
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const [productsData, categoriesData] = await Promise.all([
          getProducts({}),
          getCategories()
        ])
        setProducts(productsData)
        setCategories(categoriesData)
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setSearchParams({ ...Object.fromEntries(searchParams), search: searchTerm })
  }

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategories(prev => {
      const isSelected = prev.includes(categoryId)
      if (isSelected) {
        return prev.filter(id => id !== categoryId)
      } else {
        return [...prev, categoryId]
      }
    })
  }

  const handleSortChange = (value: string) => {
    setSortBy(value)
    const sortedProducts = [...products]
    switch (value) {
      case 'price-asc':
        sortedProducts.sort((a, b) => a.price - b.price)
        break
      case 'price-desc':
        sortedProducts.sort((a, b) => b.price - a.price)
        break
      case 'name-asc':
        sortedProducts.sort((a, b) => a.name.localeCompare(b.name))
        break
      default:
        // Mantener el orden original para 'featured'
        break
    }
    setProducts(sortedProducts)
  }

  const filteredProducts = products.filter(product => {
    const matchesSearch = searchTerm === '' || 
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesCategory = selectedCategories.length === 0 || 
      selectedCategories.includes(product.categoryId)
    
    const matchesPrice = product.price >= priceRange[0] && 
      product.price <= priceRange[1]

    return matchesSearch && matchesCategory && matchesPrice
  })

  return (
    <div className="bg-gray-100 min-h-screen py-8">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <form onSubmit={handleSearch} className="flex-1">
            <div className="relative">
              <Input
                type="search"
                placeholder="Buscar Funkos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10"
              />
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            </div>
          </form>

          <div className="flex gap-2">
            <Select value={sortBy} onValueChange={handleSortChange}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Ordenar por..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="featured">Destacados</SelectItem>
                <SelectItem value="price-asc">Menor precio</SelectItem>
                <SelectItem value="price-desc">Mayor precio</SelectItem>
                <SelectItem value="name-asc">Nombre A-Z</SelectItem>
              </SelectContent>
            </Select>

            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline">
                  <SlidersHorizontal className="h-4 w-4 mr-2" />
                  Filtros
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Filtros</SheetTitle>
                </SheetHeader>
                <div className="py-4">
                  <h3 className="text-lg font-semibold mb-2">Categorías</h3>
                  <div className="space-y-2">
                    {categories.map((category) => (
                      <div key={category.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={category.id}
                          checked={selectedCategories.includes(category.id)}
                          onCheckedChange={() => handleCategoryChange(category.id)}
                        />
                        <Label htmlFor={category.id}>{category.name}</Label>
                      </div>
                    ))}
                  </div>

                  <h3 className="text-lg font-semibold mt-6 mb-2">Rango de precio</h3>
                  <div className="space-y-4">
                    <Slider
                      min={0}
                      max={100}
                      step={1}
                      value={priceRange}
                      onValueChange={setPriceRange}
                    />
                    <div className="flex justify-between text-sm text-gray-500">
                      <span>${priceRange[0]}</span>
                      <span>${priceRange[1]}</span>
                    </div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          </div>
        ) : (
          <>
            <div className="text-sm text-gray-500 mb-4">
              {filteredProducts.length} productos encontrados
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredProducts.map((product) => (
                <Card key={product.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-4">
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-48 object-contain mb-2"
                    />
                    <div className="space-y-2">
                      <h3 className="font-semibold text-lg line-clamp-2">{product.name}</h3>
                      <p className="text-gray-500 text-sm line-clamp-2">{product.description}</p>
                      <p className="text-xl text-[#3483fa]">${product.price.toFixed(2)}</p>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-green-600">
                          {product.stock > 0 ? 'En stock' : 'Agotado'}
                        </span>
                        <span className="text-sm text-gray-500">{product.category.name}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}