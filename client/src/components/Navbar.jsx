import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/authHook";

const navItems = [
  { name: "Drawing", to: "/drawing" },
  { name: "Bagan", to: "/bracket" },
  { name: "Buat Jadwal", to: "/buat-jadwal" },
  { name: "Jadwal", to: "/jadwal" },
  { name: "Jadwal Seni", to: "/jadwal-seni" },
  { name: "Input Atlet", to: "/daftar" },
  { name: "Daftar Juara", to: "/juara" },
  { name: "Klasemen", to: "/klasemen" },
];

const NavbarNoIcons = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { isLoggedIn, logout } = useAuth();

  const user = localStorage.getItem("activeRole");

  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
    setIsOpen(false);
  };

  const MenuIcon = (props) => (
    <svg
      className="block h-6 w-6"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      {...props}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M4 6h16M4 12h16M4 18h16"
      />
    </svg>
  );

  const XIcon = (props) => (
    <svg
      className="block h-6 w-6"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      {...props}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M6 18L18 6M6 6l12 12"
      />
    </svg>
  );

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50 print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <img
              src="/pagarnusa.png"
              alt="Logo Pagar Nusa"
              className="h-12 w-12 object-contain"
            />
            <div className="flex flex-col items-start justify-center">
              <span className="text-sm font-bold text-gray-900">
                KEJURCAB VII
              </span>
              <span className="text-2xl font-bold text-green-600">
                Pagar<span className="text-gray-900"> Nusa</span>
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden sm:ml-6 sm:flex sm:items-center sm:space-x-4">
            {/* 💡 Hanya tampil jika SUDAH login */}
            {isLoggedIn && (
              <div className="flex space-x-4 mr-4">
                {navItems.map((item) => (
                  <Link
                    key={item.name}
                    to={item.to}
                    className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:border-green-500 hover:text-gray-900 transition duration-150"
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            )}

            {/* Auth Button */}
            {isLoggedIn && user ? (
              <div className="flex items-center space-x-2 border-l pl-4">
                <p className="text-sm font-medium text-gray-700">{user}</p>
                <button
                  onClick={handleLogout}
                  className="px-3 py-1 text-sm font-medium text-white bg-red-500 rounded-md hover:bg-red-600 transition shadow-sm"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center border-l pl-4">
                <Link
                  to="/login"
                  className="px-4 py-1.5 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 transition shadow-sm"
                >
                  Login
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="-mr-2 flex items-center sm:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
            >
              {isOpen ? <XIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {isOpen && (
        <div className="sm:hidden border-t">
          {/* 💡 Nav Links hanya tampil jika SUDAH login */}
          {isLoggedIn && (
            <div className="pt-2 pb-3 space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.to}
                  className="block pl-3 pr-4 py-2 border-l-4 border-transparent text-base font-medium text-gray-600 hover:bg-gray-50 hover:border-green-500 hover:text-gray-900"
                  onClick={() => setIsOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
            </div>
          )}

          {/* Auth Section */}
          <div className="pt-4 pb-4 px-4 border-t border-gray-100 bg-gray-50">
            {isLoggedIn && user ? (
              <>
                <p className="text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">
                  USER: {user}
                </p>
                <button
                  onClick={handleLogout}
                  className="w-full text-center py-2 text-base font-medium text-white bg-red-500 rounded-md hover:bg-red-600 transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setIsOpen(false)}
                className="w-full block text-center py-2 text-base font-medium text-white bg-green-600 rounded-md hover:bg-green-700 transition"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default NavbarNoIcons;
