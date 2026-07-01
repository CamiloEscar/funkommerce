import { Link } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import { 
  ShoppingCart, 
  User, 
  Package, 
  Search, 
  ChevronDown, 
  Bell, 
  Heart,
  LogOut,
  Menu
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Navbar() {
  const { isAuthenticated, loginWithRedirect, logout, user } = useAuth0();

  const handleLogout = () => {
    logout({ returnTo: window.location.origin });
  };

  const UserMenu = () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-8 w-8">
            <AvatarImage src={user?.picture} alt={user?.name} />
            <AvatarFallback>{user?.name?.charAt(0)}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Mi Cuenta</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/profile" className="flex items-center">
            <User className="mr-2 h-4 w-4" />
            Perfil
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/favorites" className="flex items-center">
            <Heart className="mr-2 h-4 w-4" />
            Favoritos
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/notifications" className="flex items-center">
            <Bell className="mr-2 h-4 w-4" />
            Notificaciones
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout} className="text-red-600">
          <LogOut className="mr-2 h-4 w-4" />
          Cerrar sesión
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <nav className="sticky top-0 z-50 bg-[#fff159] text-[#333] shadow-md">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Mobile menu button */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px]">
              <div className="flex flex-col space-y-4 mt-8">
                <Link to="/offers" className="text-lg">Ofertas</Link>
                <Link to="/products" className="text-lg">Productos</Link>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="text-lg w-full justify-start">
                      Categorías <ChevronDown className="ml-2" size={16} />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem>Marvel</DropdownMenuItem>
                    <DropdownMenuItem>DC Comics</DropdownMenuItem>
                    <DropdownMenuItem>Star Wars</DropdownMenuItem>
                    <DropdownMenuItem>Disney</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </SheetContent>
          </Sheet>

          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <Package className="w-8 h-8 text-[#3483fa]" />
            <span className="text-xl font-bold text-[#3483fa] hidden md:inline">FunkoMarket</span>
          </Link>

          {/* Search bar */}
          <div className="hidden md:flex relative flex-1 max-w-xl mx-6">
            <Input
              type="text"
              placeholder="Buscar productos, marcas y más..."
              className="w-full pl-10 pr-4 py-2 rounded-sm text-sm border-gray-300 focus:border-[#3483fa] focus:ring focus:ring-[#3483fa] focus:ring-opacity-50"
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          </div>

          {/* Desktop navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="text-sm font-normal hover:bg-transparent hover:text-[#3483fa]">
                  Categorías <ChevronDown size={16} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>Marvel</DropdownMenuItem>
                <DropdownMenuItem>DC Comics</DropdownMenuItem>
                <DropdownMenuItem>Star Wars</DropdownMenuItem>
                <DropdownMenuItem>Disney</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Link to="/offers" className="text-sm hover:text-[#3483fa]">
              Ofertas
            </Link>

            <Link to="/products" className="text-sm hover:text-[#3483fa]">
              Productos
            </Link>
          </div>

          {/* Auth section */}
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <div className="hidden md:flex items-center space-x-4">
                  <Link to="/favorites" className="text-sm hover:text-[#3483fa]">
                    <Heart size={20} />
                  </Link>
                  <Link to="/notifications" className="text-sm hover:text-[#3483fa]">
                    <Bell size={20} />
                  </Link>
                </div>
                <UserMenu />
              </>
            ) : (
              <Button
                onClick={() => loginWithRedirect()}
                variant="ghost"
                className="text-sm font-normal hover:bg-transparent hover:text-[#3483fa]"
              >
                Ingresar
              </Button>
            )}

            <Link to="/cart" className="relative hover:text-[#3483fa]">
              <ShoppingCart size={20} />
            </Link>
          </div>
        </div>

        {/* Mobile search bar */}
        <div className="md:hidden pb-4">
          <div className="relative">
            <Input
              type="text"
              placeholder="Buscar productos, marcas y más..."
              className="w-full pl-10 pr-4 py-2 rounded-sm text-sm border-gray-300 focus:border-[#3483fa] focus:ring focus:ring-[#3483fa] focus:ring-opacity-50"
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          </div>
        </div>
      </div>
    </nav>
  );
}