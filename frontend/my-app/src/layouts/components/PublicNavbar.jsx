import { useState, useEffect, useContext, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Search, ShoppingBag, User, Zap, ChevronDown, Heart, LogOut } from 'lucide-react';
import { AuthContext } from '../../store/AuthContext';
import { SavedProductsContext } from '../../store/SavedProductsContext';

const NAV_LINKS = [
  { label: 'Trang chủ', path: '/' },
  { label: 'Sản phẩm', path: '/products' },
  { label: 'Brand', path: '/products?type=brand' },
  { label: 'Secondhand', path: '/secondhand' },
  { label: 'Thời trang', path: '/products?category=Thời+trang' },
  { label: 'Điện tử', path: '/products?category=Điện+tử' },
  { label: 'Mỹ phẩm', path: '/products?category=Mỹ+phẩm' },
];

export default function PublicNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  const { user, isAuthenticated, logout } = useContext(AuthContext);
  const { savedCount } = useContext(SavedProductsContext);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
  }, [location]);

  // Click outside to close dropdown
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownRef]);

  const isHome = location.pathname === '/';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled || !isHome
            ? 'bg-white/95 backdrop-blur-xl shadow-lg shadow-black/5 border-b border-gray-100'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[72px]">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-lg transition-all duration-300 ${
                scrolled || !isHome
                  ? 'bg-gradient-to-br from-brand-500 to-brand-600 shadow-brand-500/25'
                  : 'bg-white/20 backdrop-blur-sm'
              }`}>
                <Zap className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col">
                <span className={`text-[17px] font-bold tracking-tight leading-none transition-colors duration-300 ${
                  scrolled || !isHome ? 'text-gray-900' : 'text-white'
                }`}>
                  DealWear
                </span>
                <span className={`text-[10px] font-semibold uppercase tracking-widest mt-0.5 transition-colors duration-300 ${
                  scrolled || !isHome ? 'text-brand-500' : 'text-brand-300'
                }`}>
                  Deals tốt nhất
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-1">
              {NAV_LINKS.map((link) => {
                const isActive =
                  link.path === '/'
                    ? location.pathname === '/'
                    : location.pathname + location.search === link.path ||
                      (link.path === '/products' && location.pathname === '/products' && !location.search);

                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`px-4 py-2 text-sm font-medium rounded-xl transition-all duration-300 ${
                      isActive
                        ? scrolled || !isHome
                          ? 'bg-brand-50 text-brand-600'
                          : 'bg-white/20 text-white'
                        : scrolled || !isHome
                          ? 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                          : 'text-white/80 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-3">
              {/* Saved Items Icon */}
              <Link
                to="/saved"
                className={`relative p-2.5 rounded-xl transition-all ${
                  scrolled || !isHome
                    ? 'text-gray-600 hover:bg-gray-100 hover:text-rose-500'
                    : 'text-white hover:bg-white/10 hover:text-rose-300'
                }`}
              >
                <Heart className="w-5 h-5" />
                {savedCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white shadow-sm ring-2 ring-white">
                    {savedCount > 99 ? '99+' : savedCount}
                  </span>
                )}
              </Link>

              {/* Auth Button or User Dropdown */}
              {!isAuthenticated ? (
                <Link
                  to="/login"
                  className={`hidden sm:inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl transition-all duration-300 ${
                    scrolled || !isHome
                      ? 'bg-gradient-to-r from-brand-500 to-brand-600 text-white shadow-md shadow-brand-500/20 hover:shadow-lg hover:shadow-brand-500/30 hover:-translate-y-0.5'
                      : 'bg-white/20 backdrop-blur-sm text-white border border-white/20 hover:bg-white/30'
                  }`}
                >
                  <User className="w-4 h-4" />
                  Đăng nhập
                </Link>
              ) : (
                <div className="relative hidden sm:block" ref={dropdownRef}>
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-all border ${
                      scrolled || !isHome
                        ? 'border-gray-200 hover:bg-gray-50'
                        : 'border-white/30 hover:bg-white/10 text-white'
                    }`}
                  >
                    <img
                      src={user?.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.fullName || 'User')}&background=10b981&color=fff`}
                      alt="Avatar"
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <span className="text-sm font-semibold max-w-[100px] truncate">
                      {user?.fullName?.split(' ').length > 1 
                        ? user.fullName.split(' ').slice(1).join(' ') 
                        : user?.fullName || 'User'}
                    </span>
                    <ChevronDown className="w-4 h-4 opacity-70" />
                  </button>

                  {/* Dropdown Menu */}
                  {dropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                      <div className="px-4 py-2 border-b border-gray-100 mb-1">
                        <p className="text-sm font-semibold text-gray-900 truncate">{user?.fullName}</p>
                        <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                      </div>
                      <Link
                        to="/profile"
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-brand-600 transition-colors"
                      >
                        <User className="w-4 h-4" />
                        Hồ sơ của tôi
                      </Link>
                      <Link
                        to="/saved"
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-brand-600 transition-colors"
                      >
                        <Heart className="w-4 h-4" />
                        Sản phẩm đã lưu
                      </Link>
                      {user?.role === 'ROLE_ADMIN' && (
                        <Link
                          to="/admin/dashboard"
                          className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-brand-600 transition-colors"
                        >
                          <Zap className="w-4 h-4" />
                          Quản lý (Admin)
                        </Link>
                      )}
                      <div className="h-px bg-gray-100 my-1" />
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Đăng xuất
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className={`lg:hidden p-2.5 rounded-xl transition-all ${
                  scrolled || !isHome
                    ? 'text-gray-600 hover:bg-gray-100'
                    : 'text-white hover:bg-white/10'
                }`}
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <div
          className={`lg:hidden overflow-hidden transition-all duration-500 ease-in-out ${
            mobileOpen ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="bg-white border-t border-gray-100 px-4 py-4 space-y-1 shadow-xl">
            {isAuthenticated && (
              <div className="flex items-center gap-3 px-4 py-3 mb-2 bg-gray-50 rounded-xl">
                <img
                  src={user?.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.fullName || 'User')}&background=10b981&color=fff`}
                  alt="Avatar"
                  className="w-10 h-10 rounded-full"
                />
                <div>
                  <p className="text-sm font-semibold text-gray-900">{user?.fullName}</p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                </div>
              </div>
            )}

            {NAV_LINKS.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 hover:text-brand-600 hover:bg-brand-50 rounded-xl transition-all"
              >
                {link.label}
              </Link>
            ))}
            
            <div className="pt-2 border-t border-gray-100">
              {!isAuthenticated ? (
                <Link
                  to="/login"
                  className="flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-gradient-to-r from-brand-500 to-brand-600 rounded-xl"
                >
                  <User className="w-4 h-4" />
                  Đăng nhập
                </Link>
              ) : (
                <>
                  <Link
                    to="/profile"
                    className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 hover:text-brand-600 hover:bg-brand-50 rounded-xl transition-all"
                  >
                    <User className="w-5 h-5 text-gray-400" />
                    Hồ sơ của tôi
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                  >
                    <LogOut className="w-5 h-5" />
                    Đăng xuất
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
