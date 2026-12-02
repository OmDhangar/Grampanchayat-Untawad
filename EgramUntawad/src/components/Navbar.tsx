import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X,User, ChevronDown, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/useLanguage";
import { translations } from "@/lib/translations";
import { useAuth } from "@/context/AuthContext";

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const closeTimeout = useRef<number | null>(null);
  const location = useLocation();
  const { language, toggleLanguage } = useLanguage();
  const t = translations[language];
  const { isAuthenticated, user, logout } = useAuth(); 
  const [userMenuOpen, setUserMenuOpen] = useState(false);


  const navLinks = [
    { name: t.nav.home, path: "/", id: "home" },
    {
      name: t.nav.about,
      id: "about",
      subItems: [
        {name: t.nav.aboutSubmenu.aboutVil, path: "/about" },
        { name: t.nav.aboutSubmenu.members, path: "/about/members" },
        { name: t.nav.aboutSubmenu.gallery, path: "/about/gallery" }
       
       
      ],
    },
    {
      name: t.nav.services,
      id: "services",
      subItems: [
        {name: t.nav.servicesSubmenu.certificates, path: "/services" },
        { name: t.nav.servicesSubmenu.selfdeclarations, path: "/services/selfdeclarations" },
        { name: t.nav.servicesSubmenu.taxation, path: "/services/taxation" }
       
      ],
    },
    { name: t.nav.contact, path: "/contact", id: "contact" },
    { name: (t.nav as any).schemes, path: "/schemes", id: "schemes" },
  ];

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
    setActiveDropdown(null);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "auto";
  }, [isOpen]);

  // helpers for hover stability
  const openDropdown = (name: string) => {
    if (closeTimeout.current) {
      window.clearTimeout(closeTimeout.current);
      closeTimeout.current = null;
    }
    setActiveDropdown(name);
  };

  const delayedCloseDropdown = (delay = 150) => {
    if (closeTimeout.current) window.clearTimeout(closeTimeout.current);
    // store numeric id; TS needs window.setTimeout return typed
    closeTimeout.current = window.setTimeout(() => {
      setActiveDropdown(null);
      closeTimeout.current = null;
    }, delay) as unknown as number;
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-md"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo (uses public/logo.png) */}
          {/* TODO: Place the provided logo image in `public/logo.png` so it is served at `/logo.png` */}
          <Link to="/" className="flex items-center space-x-3 group select-none">
            <img
              src="/gpicon.png"
              alt="ग्रामपंचायत उंटावद logo"
              className={`w-12 h-12 rounded-full object-cover shadow-lg group-hover:scale-105 transition-transform duration-300 ${
                location.pathname === "/" && !isScrolled ? "ring-2 " : "ring-0"
              }`}
            />
            <div className="flex flex-col leading-tight">
              <span className={`text-xl font-bold ${location.pathname === "/" && !isScrolled ? "text-yellow-400" : "text-gray-900"}`}>ग्रामपंचायत उंटावद</span>
              <span className={`text-sm font-medium ${location.pathname === "/" && !isScrolled ? "text-yellow-300/90" : "text-gray-700"}`}>ता. शिरपूर जि. धुळे</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <div
                key={link.id}
                className="relative"
                onMouseEnter={() => link.subItems ? openDropdown(link.name) : undefined}
                onMouseLeave={() => link.subItems ? delayedCloseDropdown() : undefined}
              >
                <Link
                  to={link.path}
                  className={`relative font-semibold transition-all duration-300 flex items-center gap-1 ${
                    location.pathname === link.path
                      ? (location.pathname === "/" && !isScrolled ? "text-yellow-400" : "text-yellow-600")
                      : (location.pathname === "/" && !isScrolled ? "text-yellow-200 hover:text-yellow-400" : "text-gray-900 hover:text-yellow-600")
                  }`}
                >
                  {link.name}
                  {link.subItems && <ChevronDown size={16} />}
                </Link>

                {link.subItems && activeDropdown === link.name && (
                  <div
                    // position the dropdown flush under the parent to avoid any gap
                    className="absolute left-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg py-2 w-52 z-50"
                    onMouseEnter={() => openDropdown(link.name)}
                    onMouseLeave={() => delayedCloseDropdown()}
                  >
                    {link.subItems.map((sub) => (
                      <Link
                          key={sub.path}
                          to={sub.path}
                          className="block px-4 py-2 text-sm font-semibold text-gray-800 hover:bg-yellow-100 transition-colors"
                        >
                          {sub.name}
                        </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Buttons */}
            <div className="flex items-center space-x-3 ml-4">
            {/* Language Toggle Button */}
            <button
              onClick={toggleLanguage}
              className={`p-2 rounded-lg transition-all duration-300 ${
                location.pathname === "/" && !isScrolled
                  ? "hover:bg-yellow-400/20 text-yellow-400"
                  : "hover:bg-gray-200 text-gray-900"
              }`}
            >
              <Globe size={20} />
              <span className="text-xs ml-1">{language.toUpperCase()}</span>
            </button>

            {/* AUTH BUTTONS */}
            {isAuthenticated ? (
              <>

                {/* Dashboard shortcut */}
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className={`flex items-center gap-2 p-2 rounded-lg transition-all ${
                      location.pathname === "/" && !isScrolled
                        ? "text-yellow-400 hover:bg-yellow-400/20"
                        : "text-gray-900 hover:bg-gray-200"
                    }`}
                  >
                    <User size={22} />
                    <ChevronDown size={18} />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg w-40 py-2 z-50">
                      {/* Dashboard */}
                      <Link
                        to={user?.role === "admin" ? "/admin" : "/dashboard"}
                        onClick={() => setUserMenuOpen(false)}
                        className="block px-4 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-100"
                      >
                        Dashboard
                      </Link>

                      {/* Logout */}
                      <button
                        onClick={logout}
                        className="w-full text-left block px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-100"
                      >
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                {/* Login */}
                <Link to="/login">
                  <Button
                    variant="outline"
                    size="sm"
                    className={`font-semibold transition-all duration-300 ${
                      location.pathname === "/" && !isScrolled
                        ? "border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-gray-900"
                        : "border-yellow-600 text-yellow-600 hover:bg-yellow-600 hover:text-white"
                    }`}
                  >
                    Login
                  </Button>
                </Link>

                {/* Signup */}
                <Link to="/register">
                  <Button
                    size="sm"
                    className={`font-semibold shadow-lg transition-all duration-300 ${
                      location.pathname === "/" && !isScrolled
                        ? "bg-yellow-500 text-gray-900 hover:bg-yellow-400"
                        : "bg-yellow-600 text-white hover:bg-yellow-500"
                    }`}
                  >
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </div>

          </div>

          {/* Hamburger */}
          <button
            className={`md:hidden p-2 rounded-lg transition-colors ${location.pathname === "/" && !isScrolled ? "text-yellow-400 hover:text-yellow-300 hover:bg-yellow-400/10" : "text-gray-900 hover:text-yellow-600 hover:bg-gray-100"}`}
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle Menu"
          >
            {isOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </div>

      {/* Mobile menu & drawer omitted for brevity - keep your existing mobile code */}
    </nav>
  );
};

export default Navbar;
