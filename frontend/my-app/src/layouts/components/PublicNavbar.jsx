import { useState, useEffect, useContext, useRef, startTransition } from 'react';
import PropTypes from 'prop-types';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Search, User, Zap, ChevronDown, Heart, LogOut, LayoutDashboard } from 'lucide-react';
import { AuthContext } from '../../store/AuthContext';
import { SavedProductsContext } from '../../store/SavedProductsContext';
import { useTheme } from '../../store/ThemeContext';
import logoLight from '../../assets/logo DW-05.png';
import logoDark from '../../assets/logo DW-04.png';

const NAV_LINKS = [
  { label: 'Trang chủ', path: '/' },
  { label: 'Sản phẩm', path: '/products' },
  { label: 'Shops', path: '/shops' },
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
  const { themeMode } = useTheme();
  const dropdownRef = useRef(null);

  const { user, isAuthenticated, logout } = useContext(AuthContext);
  const { savedCount } = useContext(SavedProductsContext);

  const isHome = location.pathname === '/';
  const isShops = location.pathname.startsWith('/shops');
  const isGlassMode = isHome && !scrolled;
  const isDarkTheme = isGlassMode || isShops;
  
  const getDisplayName = () => {
    if (!user?.fullName) return 'User';
    const names = user.fullName.split(' ');
    return names.length > 1 ? names.slice(1).join(' ') : user.fullName;
  };
  const displayName = getDisplayName();

  const getNavbarBgClass = () => {
    if (isShops) {
      return scrolled 
        ? 'bg-black/95 backdrop-blur-xl shadow-lg border-b border-white/10' 
        : 'bg-[#0a0a0c]';
    }
    if (isGlassMode) {
      return 'bg-transparent';
    }
    return 'bg-white dark:bg-surface-900/95 backdrop-blur-xl shadow-lg shadow-black/5 border-b border-gray-100 dark:border-surface-700';
  };
  const navbarBgClass = getNavbarBgClass();

  const avatarUrl = user?.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.fullName || 'User')}&background=10b981&color=fff`;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    startTransition(() => {
      setMobileOpen(false);
      setDropdownOpen(false);
    });
  }, [location]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  // Click outside to close dropdown
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);


  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${navbarBgClass}`}
    >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Top Row: Logo, Search, Actions */}
          <div className={`flex items-center justify-between transition-all duration-500 gap-8 ${
            scrolled ? 'h-[64px]' : 'h-[80px]'
          }`}>
            {/* Logo */}
            <Logo isGlassMode={isDarkTheme} themeMode={themeMode} />

            {/* Prominent Search Bar (Top Center) */}
            <SearchBar isGlassMode={isDarkTheme} />


            {/* Right Actions */}
            <div className="flex items-center gap-3 flex-shrink-0">
              {/* Saved Items Icon */}
              <Link
                to="/saved"
                className={`relative p-2.5 rounded-xl transition-all duration-300 ${
                  isDarkTheme
                    ? 'text-white hover:bg-white/10 hover:text-rose-300'
                    : 'text-gray-600 dark:text-surface-300 hover:bg-gray-100 dark:hover:bg-surface-800 hover:text-rose-500'
                }`}
              >
                <Heart className="w-5 h-5" />
                {savedCount > 0 && (
                  <span className="absolute top-1 right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-lg ring-2 ring-white">
                    {savedCount > 99 ? '99+' : savedCount}
                  </span>
                )}
              </Link>

              {/* Auth Button or User Dropdown */}
              {isAuthenticated ? (
                <UserDropdown 
                  user={user} 
                  isGlassMode={isDarkTheme} 
                  dropdownOpen={dropdownOpen}
                  setDropdownOpen={setDropdownOpen}
                  dropdownRef={dropdownRef}
                  handleLogout={handleLogout}
                  displayName={displayName}
                  avatarUrl={avatarUrl}
                />
              ) : (
                <Link
                  to="/login"
                  className={`hidden sm:inline-flex items-center gap-2 px-6 py-3 text-sm font-bold rounded-xl transition-all duration-500 ${
                    isDarkTheme
                      ? 'bg-white/15 backdrop-blur-md text-white border border-white/20 hover:bg-white/25 hover:-translate-y-0.5'
                      : 'bg-gray-900 dark:bg-brand-600 text-white shadow-lg shadow-gray-900/10 dark:shadow-brand-600/20 hover:shadow-xl hover:bg-brand-600 dark:hover:bg-brand-500 hover:-translate-y-0.5'
                  }`}
                >
                  <User className="w-4 h-4" />
                  Đăng nhập
                </Link>
              )}

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                className={`lg:hidden p-2.5 rounded-xl transition-all ${
                  isDarkTheme
                    ? 'text-white hover:bg-white/10'
                    : 'text-gray-600 dark:text-surface-300 hover:bg-gray-100 dark:hover:bg-surface-800'
                }`}
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Bottom Row: Navigation Links */}
          <div className={`hidden lg:flex items-center justify-center transition-all duration-500 overflow-hidden ${
            scrolled ? 'h-0 opacity-0 pointer-events-none' : 'h-12 opacity-100 border-t border-white/10'
          }`}>
            <div className="flex items-center gap-2">
              {NAV_LINKS.map((link) => (
                <DesktopNavLink 
                  key={link.path}
                  link={link}
                  location={location}
                  isDarkTheme={isDarkTheme}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Mobile Backdrop Overlay */}
        {mobileOpen && (
          <button
            className="lg:hidden fixed inset-0 top-[64px] z-40 bg-black/40 backdrop-blur-sm w-full h-full border-none cursor-default"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          />
        )}

        {/* Mobile Menu */}
        <MobileMenu 
          mobileOpen={mobileOpen}
          isAuthenticated={isAuthenticated}
          user={user}
          avatarUrl={avatarUrl}
          NAV_LINKS={NAV_LINKS}
          savedCount={savedCount}
          handleLogout={handleLogout}
        />
      </nav>
  );
}

function Logo({ isGlassMode, themeMode }) {
  // If glass mode is active (like on a transparent hero header), it is considered "effectively dark".
  const effectivelyDark = isGlassMode || themeMode === 'dark';
  const logoSrc = effectivelyDark ? logoDark : logoLight;

  return (
    <Link to="/" className="flex items-center gap-3 group flex-shrink-0">
      <img 
        key={logoSrc}
        src={logoSrc} 
        alt="DealWear Logo" 
        className="h-[60px] w-auto object-contain drop-shadow-sm transition-all duration-300"
      />
      <div className="flex flex-col justify-center pt-1">
        <span className={`text-[20px] font-black tracking-tight leading-none transition-colors duration-300 ${
          isGlassMode ? 'text-white' : 'text-gray-900 dark:text-surface-50'
        }`}>
          DealWear
        </span>
        <span className={`text-[11px] font-bold uppercase tracking-widest mt-1 transition-colors duration-300 ${
          isGlassMode ? 'text-brand-300' : 'text-brand-500'
        }`}>
          Deals tốt nhất
        </span>
      </div>
    </Link>
  );
}

Logo.propTypes = {
  isGlassMode: PropTypes.bool.isRequired,
};

function SearchBar({ isGlassMode }) {
  const iconClass = isGlassMode ? 'text-white/70' : 'text-gray-400 dark:text-surface-500';
  const inputClass = isGlassMode
    ? 'bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:bg-white/20 focus:border-white/40 focus:shadow-2xl'
    : 'bg-gray-100 dark:bg-surface-800/80 border-transparent text-gray-900 dark:text-surface-50 placeholder:text-gray-400 dark:placeholder:text-surface-500 focus:bg-white dark:focus:bg-surface-900 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 focus:shadow-xl';
  const buttonClass = isGlassMode
    ? 'bg-gradient-to-r from-brand-400 to-brand-600 text-white shadow-brand-600/30 hover:from-white hover:to-white hover:text-brand-600 hover:shadow-white/20'
    : 'bg-gradient-to-r from-gray-800 to-gray-900 text-white shadow-gray-900/20 hover:from-brand-600 hover:to-brand-700 hover:shadow-brand-500/30';

  return (
    <div className="hidden lg:flex flex-1 max-w-2xl">
      <div className="relative w-full group">
        <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
          <Search className={`w-5 h-5 transition-colors ${iconClass}`} />
        </div>
        <input
          type="text"
          placeholder="Tìm kiếm deal hot, sản phẩm, thương hiệu..."
          className={`w-full pl-12 pr-4 py-3.5 text-[15px] font-medium rounded-2xl border transition-all duration-500 outline-none ${inputClass}`}
        />
        <button className={`absolute right-1.5 top-1.5 bottom-1.5 px-7 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all duration-300 shadow-lg active:scale-95 ${buttonClass}`}>
          Tìm kiếm
        </button>
      </div>
    </div>
  );
}

SearchBar.propTypes = {
  isGlassMode: PropTypes.bool.isRequired,
};

function UserDropdown({ 
  user, isGlassMode, dropdownOpen, setDropdownOpen, dropdownRef, handleLogout, displayName, avatarUrl 
}) {
  return (
    <div className="relative hidden sm:block" ref={dropdownRef}>
      <button
        onClick={() => setDropdownOpen(!dropdownOpen)}
        className={`flex items-center gap-3 px-1.5 py-1.5 pr-4 rounded-full transition-all duration-300 border ${
          isGlassMode
            ? 'border-white/20 bg-white/10 hover:bg-white/20 text-white'
            : 'border-gray-100 dark:border-surface-700 bg-gray-50/50 dark:bg-surface-800/50 hover:bg-white dark:hover:bg-surface-900 hover:shadow-md'
        }`}
      >
        <img
          src={avatarUrl}
          alt="Avatar"
          className="w-8.5 h-8.5 rounded-full object-cover shadow-sm ring-2 ring-white/10"
        />
        <span className={`text-sm font-bold truncate ${
          isGlassMode ? 'text-white' : 'text-gray-900 dark:text-surface-50'
        }`}>
          {displayName}
        </span>
        <ChevronDown className={`w-4 h-4 transition-all duration-300 ${
          dropdownOpen ? 'rotate-180' : ''
        } ${
          isGlassMode ? 'text-white/70' : 'text-gray-500 dark:text-surface-400'
        }`} />
      </button>

      {dropdownOpen && (
        <div className="absolute right-0 mt-3 w-64 bg-white dark:bg-surface-900 rounded-[1.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.15)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-gray-100 dark:border-surface-700 py-3 z-50 animate-in fade-in slide-in-from-top-3 duration-300">
          <div className="px-5 py-3 border-b border-gray-50 dark:border-surface-800 mb-2">
            <p className="text-sm font-black text-gray-900 dark:text-surface-50 truncate">{user?.fullName}</p>
            <p className="text-xs text-gray-400 dark:text-surface-400 font-medium truncate mt-0.5">{user?.email}</p>
          </div>
          <Link
            to="/profile"
            className="flex items-center gap-3 px-5 py-2.5 text-sm font-bold text-gray-600 dark:text-surface-300 hover:bg-brand-50 dark:hover:bg-brand-500/10 hover:text-brand-600 transition-all"
          >
            <User className="w-4.5 h-4.5" />
            Hồ sơ của tôi
          </Link>
          <Link
            to="/saved"
            className="flex items-center gap-3 px-5 py-2.5 text-sm font-bold text-gray-600 dark:text-surface-300 hover:bg-brand-50 dark:hover:bg-brand-500/10 hover:text-brand-600 transition-all"
          >
            <Heart className="w-4.5 h-4.5" />
            Sản phẩm đã lưu
          </Link>
          {user?.role === 'ROLE_ADMIN' && (
            <Link
              to="/admin/dashboard"
              className="flex items-center gap-3 px-5 py-2.5 text-sm font-bold text-gray-600 dark:text-surface-300 hover:bg-brand-50 dark:hover:bg-brand-500/10 hover:text-brand-600 transition-all"
            >
              <LayoutDashboard className="w-4.5 h-4.5" />
              Quản lý Admin
            </Link>
          )}
          <div className="h-px bg-gray-50 dark:bg-surface-800 my-2 mx-3" />
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-5 py-2.5 text-sm font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-all"
          >
            <LogOut className="w-4.5 h-4.5" />
            Đăng xuất
          </button>
        </div>
      )}
    </div>
  );
}

UserDropdown.propTypes = {
  user: PropTypes.shape({
    fullName: PropTypes.string,
    email: PropTypes.string,
    role: PropTypes.string,
    avatarUrl: PropTypes.string,
  }),
  isGlassMode: PropTypes.bool.isRequired,
  dropdownOpen: PropTypes.bool.isRequired,
  setDropdownOpen: PropTypes.func.isRequired,
  dropdownRef: PropTypes.oneOfType([
    PropTypes.func, 
    PropTypes.shape({ current: PropTypes.instanceOf(Element) })
  ]),
  handleLogout: PropTypes.func.isRequired,
  displayName: PropTypes.string.isRequired,
  avatarUrl: PropTypes.string.isRequired,
};

function MobileMenu({ mobileOpen, isAuthenticated, user, avatarUrl, NAV_LINKS, savedCount, handleLogout }) {
  return (
    <div
      className={`lg:hidden overflow-hidden transition-all duration-500 ease-in-out relative z-50 ${
        mobileOpen ? 'max-h-[80vh] opacity-100' : 'max-h-0 opacity-0'
      }`}
    >
      <div className="bg-white dark:bg-surface-900 border-t border-gray-100 dark:border-surface-700 px-4 py-4 space-y-1 shadow-xl max-h-[calc(80vh-64px)] overflow-y-auto">
        {isAuthenticated && (
          <div className="flex items-center gap-3 px-4 py-3 mb-2 bg-gray-50 dark:bg-surface-800 rounded-xl">
            <img
              src={avatarUrl}
              alt="Avatar"
              className="w-10 h-10 rounded-full"
            />
            <div>
              <p className="text-sm font-semibold text-gray-900 dark:text-surface-50">{user?.fullName}</p>
              <p className="text-xs text-gray-500 dark:text-surface-400">{user?.email}</p>
            </div>
          </div>
        )}

        {NAV_LINKS.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 dark:text-surface-200 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-500/10 rounded-xl transition-all"
          >
            {link.label}
          </Link>
        ))}
        
        <div className="pt-2 border-t border-gray-100 dark:border-surface-800">
          {isAuthenticated ? (
            <>
              <Link
                to="/profile"
                className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 dark:text-surface-300 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-500/10 rounded-xl transition-all"
              >
                <User className="w-5 h-5 text-gray-400 dark:text-surface-500" />
                Hồ sơ của tôi
              </Link>
              <Link
                to="/saved"
                className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 dark:text-surface-300 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-500/10 rounded-xl transition-all"
              >
                <Heart className="w-5 h-5 text-gray-400 dark:text-surface-500" />
                Sản phẩm đã lưu
                {savedCount > 0 && <span className="ml-auto text-xs font-bold text-rose-500">{savedCount}</span>}
              </Link>
              {user?.role === 'ROLE_ADMIN' && (
                <Link
                  to="/admin/dashboard"
                  className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-600 dark:text-surface-300 hover:bg-brand-50 dark:hover:bg-brand-500/10 hover:text-brand-600 rounded-xl transition-all"
                >
                  <LayoutDashboard className="w-5 h-5" />
                  Quản lý Admin
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl transition-all"
              >
                <LogOut className="w-5 h-5" />
                Đăng xuất
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-gradient-to-r from-brand-500 to-brand-600 rounded-xl"
            >
              <User className="w-4 h-4" />
              Đăng nhập
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

MobileMenu.propTypes = {
  mobileOpen: PropTypes.bool.isRequired,
  isAuthenticated: PropTypes.bool.isRequired,
  user: PropTypes.shape({
    fullName: PropTypes.string,
    email: PropTypes.string,
    role: PropTypes.string,
    avatarUrl: PropTypes.string,
  }),
  avatarUrl: PropTypes.string.isRequired,
  NAV_LINKS: PropTypes.arrayOf(PropTypes.shape({
    label: PropTypes.string.isRequired,
    path: PropTypes.string.isRequired,
  })).isRequired,
  savedCount: PropTypes.number.isRequired,
  handleLogout: PropTypes.func.isRequired,
};

function DesktopNavLink({ link, location, isDarkTheme }) {
  const isExactPath = location.pathname === link.path;
  const isProductCategory = link.path === '/products' && location.pathname === '/products' && !location.search;
  const isPathAndQuery = location.pathname + location.search === link.path;
  
  const isActive = link.path === '/' ? isExactPath : (isPathAndQuery || isProductCategory);

  const activeClass = isDarkTheme ? 'text-white' : 'text-brand-600';
  const inactiveClass = isDarkTheme ? 'text-white/60 hover:text-white' : 'text-gray-500 dark:text-surface-400 hover:text-brand-600 dark:hover:text-brand-400';
  const underlineClass = isDarkTheme ? 'bg-white' : 'bg-brand-500';

  return (
    <Link
      to={link.path}
      className={`px-5 py-2 text-sm font-bold transition-all duration-300 relative group ${
        isActive ? activeClass : inactiveClass
      }`}
    >
      {link.label}
      <span className={`absolute bottom-1.5 left-5 right-5 h-0.5 rounded-full transition-all duration-300 transform scale-x-0 group-hover:scale-x-100 ${
        isActive ? 'scale-x-100' : ''
      } ${underlineClass}`} />
    </Link>
  );
}

DesktopNavLink.propTypes = {
  link: PropTypes.shape({
    label: PropTypes.string.isRequired,
    path: PropTypes.string.isRequired,
  }).isRequired,
  location: PropTypes.object.isRequired,
  isDarkTheme: PropTypes.bool.isRequired,
};
