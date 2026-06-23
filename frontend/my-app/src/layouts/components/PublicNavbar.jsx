/**
 * PublicNavbar — Floating pill navbar, single-row.
 * Inspired by Zipchat.ai: glassmorphic pill, clean layout.
 */
import { useState, useEffect, useContext, useRef, startTransition } from 'react';
import PropTypes from 'prop-types';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Search, User, ChevronDown, Heart, LogOut, LayoutDashboard } from 'lucide-react';
import { AuthContext } from '../../store/AuthContext';
import { SavedProductsContext } from '../../store/SavedProductsContext';
import logoLight from '../../assets/logo DW-05.png';
import logoDark from '../../assets/logo DW-04.png';

const NAV_LINKS = [
  { label: 'Trang chủ', path: '/' },
  { label: 'Sản phẩm', path: '/products', hot: true },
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
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const dropdownRef = useRef(null);
  const searchRef = useRef(null);

  const { user, isAuthenticated, logout } = useContext(AuthContext);
  const { savedCount } = useContext(SavedProductsContext);

  const isShops = location.pathname.startsWith('/shops');

  const getDisplayName = () => {
    if (!user?.fullName) return 'User';
    const names = user.fullName.split(' ');
    return names.length > 1 ? names.slice(1).join(' ') : user.fullName;
  };
  const displayName = getDisplayName();
  const avatarUrl = user?.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.fullName || 'User')}&background=0D1117&color=fff`;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    startTransition(() => {
      setMobileOpen(false);
      setDropdownOpen(false);
      setSearchOpen(false);
    });
  }, [location]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setSearchOpen(false);
    }
  };

  // Navbar style: full-width straight bar
  const isDark = isShops;

  let navClass = '';
  if (isDark) {
    navClass = 'bg-[#0a0a0c] border-b border-white/8';
  } else if (scrolled) {
    navClass = 'bg-white/95 backdrop-blur-xl border-b border-gray-100 shadow-[0_1px_12px_rgba(0,0,0,0.06)]';
  } else {
    navClass = 'bg-white/80 backdrop-blur-md border-b border-gray-100/80';
  }

  return (
    <>
      {/* Full-width straight navbar — below fixed ticker bar */}
      <nav className={`fixed top-[30px] left-0 right-0 z-50 transition-all duration-300 ${navClass}`}>
        <div className="max-w-7xl mx-auto flex items-center h-[56px] px-6 lg:px-8 gap-4">

          {/* Logo */}
          <Logo isDark={isDark} />

          {/* Nav links — desktop */}
          <div className="hidden lg:flex items-center gap-0.5 flex-1 ml-2">
            {NAV_LINKS.map((link) => (
              <DesktopNavLink key={link.path} link={link} location={location} isDark={isDark} />
            ))}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 ml-auto">
            {/* Search toggle */}
            <div className="relative" ref={searchRef}>
              <button type="button"
                onClick={() => setSearchOpen(!searchOpen)}
                className={`p-2 rounded-xl transition-all ${isDark
                  ? 'text-white/70 hover:text-white hover:bg-white/10'
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'}`}
              >
                <Search className="w-4.5 h-4.5" />
              </button>

              {/* Search dropdown */}
              {searchOpen && (
                <form
                  onSubmit={handleSearch}
                  className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.12)] border border-gray-100 p-2 flex items-center gap-2"
                >
                  <Search className="w-4 h-4 text-gray-400 ml-2 flex-shrink-0" />
                  <input
                    autoFocus
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm deal Nike, Adidas, túi xách..."
                    className="flex-1 text-sm text-gray-700 placeholder:text-gray-400 bg-transparent outline-none py-2"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-gray-900 text-white text-xs font-bold rounded-xl hover:bg-gray-700 transition-colors flex-shrink-0"
                  >
                    Tìm
                  </button>
                </form>
              )}
            </div>

            {/* Saved / Wishlist */}
            <Link
              to="/saved"
              className={`relative p-2 rounded-xl transition-all ${isDark
                ? 'text-white/70 hover:text-white hover:bg-white/10'
                : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'}`}
            >
              <Heart className="w-4.5 h-4.5" />
              {savedCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 flex items-center justify-center rounded-full bg-red-500 text-[9px] font-black text-white px-1 shadow ring-2 ring-white">
                  {savedCount > 99 ? '99+' : savedCount}
                </span>
              )}
            </Link>

            {/* Auth */}
            {isAuthenticated ? (
              <UserDropdown
                user={user}
                isDark={isDark}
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
                className={`hidden sm:inline-flex items-center gap-2 px-5 py-2 text-sm font-bold rounded-xl transition-all ${isDark
                  ? 'bg-white/15 text-white border border-white/20 hover:bg-white/25'
                  : 'bg-gray-900 text-white hover:bg-gray-700 shadow-sm'}`}
              >
                <User className="w-4 h-4" />
                Đăng nhập
              </Link>
            )}

            {/* Mobile toggle */}
            <button type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className={`lg:hidden p-2 rounded-xl transition-all ${isDark
                ? 'text-white hover:bg-white/10'
                : 'text-gray-600 hover:bg-gray-100'}`}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile overlay */}
      {mobileOpen && (
        <button type="button"
          className="lg:hidden fixed inset-0 z-40 bg-black/30 backdrop-blur-sm w-full h-full border-none cursor-default"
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
    </>
  );
}

/* ── Logo ── */
function Logo({ isDark }) {
  const logoSrc = isDark ? logoDark : logoLight;
  return (
    <Link to="/" className="flex items-center gap-3 group flex-shrink-0">
      <img 
        key={logoSrc}
        src={logoSrc} 
        alt="DealWear Logo" 
        className="h-[40px] w-auto object-contain drop-shadow-sm transition-all duration-300"
      />
      <div className="flex flex-col justify-center">
        <span className={`text-lg font-black tracking-tight leading-none transition-colors ${
          isDark ? 'text-white' : 'text-[#0D1117]'
        }`}>
          DealWear
        </span>
        <span className={`text-[9px] font-bold uppercase tracking-[0.2em] mt-1 transition-colors ${
          isDark ? 'text-blue-400' : 'text-blue-600'
        }`}>
          Deals Tốt Nhất
        </span>
      </div>
    </Link>
  );
}
Logo.propTypes = { isDark: PropTypes.bool.isRequired };

/* ── Desktop Nav Link ── */
function DesktopNavLink({ link, location, isDark }) {
  const isExactPath = location.pathname === link.path;
  const isPathAndQuery = location.pathname + location.search === link.path;
  const isProductBase = link.path === '/products' && location.pathname === '/products' && !location.search;
  const isActive = link.path === '/' ? isExactPath : (isPathAndQuery || isProductBase);

  let linkClass = '';
  if (isActive) {
    linkClass = isDark ? 'text-white font-semibold' : 'text-[#0D1117] font-semibold';
  } else {
    linkClass = isDark ? 'text-white/60 hover:text-white' : 'text-gray-500 hover:text-[#0D1117]';
  }

  return (
    <Link
      to={link.path}
      className={`relative flex items-center gap-1.5 px-3.5 py-1.5 text-[15px] font-medium rounded-lg transition-all duration-200 ${linkClass}`}
    >
      {link.hot && (
        <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse flex-shrink-0" />
      )}
      {link.label}
      {isActive && (
        <span className={`absolute bottom-0.5 left-3.5 right-3.5 h-[2px] rounded-full ${isDark ? 'bg-white' : 'bg-[#0D1117]'
          }`} />
      )}
    </Link>
  );
}
DesktopNavLink.propTypes = {
  link: PropTypes.shape({ label: PropTypes.string.isRequired, path: PropTypes.string.isRequired, hot: PropTypes.bool }).isRequired,
  location: PropTypes.object.isRequired,
  isDark: PropTypes.bool.isRequired,
};

/* ── User Dropdown ── */
function UserDropdown({ user, isDark, dropdownOpen, setDropdownOpen, dropdownRef, handleLogout, displayName, avatarUrl }) {
  return (
    <div className="relative hidden sm:block" ref={dropdownRef}>
      <button type="button"
        onClick={() => setDropdownOpen(!dropdownOpen)}
        className={`flex items-center gap-2 pl-1 pr-3 py-1 rounded-xl transition-all border ${isDark
          ? 'border-white/15 bg-white/8 hover:bg-white/15 text-white'
          : 'border-gray-100 bg-gray-50 hover:bg-white hover:shadow-sm'}`}
      >
        <img src={avatarUrl} alt="Avatar" className="w-7 h-7 rounded-lg object-cover" />
        <span className={`text-[12px] font-bold truncate max-w-[80px] ${isDark ? 'text-white' : 'text-gray-800'}`}>
          {displayName}
        </span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${dropdownOpen ? 'rotate-180' : ''} ${isDark ? 'text-white/50' : 'text-gray-400'}`} />
      </button>

      {dropdownOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-[0_16px_40px_rgba(0,0,0,0.12)] border border-gray-100 py-2 z-50">
          <div className="px-4 py-3 border-b border-gray-50 mb-1">
            <p className="text-sm font-bold text-gray-900 truncate">{user?.fullName}</p>
            <p className="text-xs text-gray-400 truncate mt-0.5">{user?.email}</p>
          </div>
          <Link to="/profile" className="flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors">
            <User className="w-4 h-4" /> Hồ sơ của tôi
          </Link>
          <Link to="/saved" className="flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors">
            <Heart className="w-4 h-4" /> Sản phẩm đã lưu
          </Link>
          {user?.role === 'ROLE_ADMIN' && (
            <Link to="/admin/dashboard" className="flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-blue-600 hover:bg-blue-50 transition-colors">
              <LayoutDashboard className="w-4 h-4" /> Quản lý Admin
            </Link>
          )}
          <div className="h-px bg-gray-50 my-1 mx-3" />
          <button type="button" onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-red-500 hover:bg-red-50 transition-colors">
            <LogOut className="w-4 h-4" /> Đăng xuất
          </button>
        </div>
      )}
    </div>
  );
}
UserDropdown.propTypes = {
  user: PropTypes.shape({ fullName: PropTypes.string, email: PropTypes.string, role: PropTypes.string }),
  isDark: PropTypes.bool.isRequired,
  dropdownOpen: PropTypes.bool.isRequired,
  setDropdownOpen: PropTypes.func.isRequired,
  dropdownRef: PropTypes.oneOfType([PropTypes.func, PropTypes.shape({ current: PropTypes.instanceOf(Element) })]),
  handleLogout: PropTypes.func.isRequired,
  displayName: PropTypes.string.isRequired,
  avatarUrl: PropTypes.string.isRequired,
};

/* ── Mobile Menu ── */
function MobileMenu({ mobileOpen, isAuthenticated, user, avatarUrl, NAV_LINKS, savedCount, handleLogout }) {
  return (
    <div className={`lg:hidden fixed top-[76px] left-4 right-4 z-50 transition-all duration-300 ${mobileOpen ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 -translate-y-3 pointer-events-none'}`}>
      <div className="bg-white rounded-2xl shadow-[0_16px_48px_rgba(0,0,0,0.15)] border border-gray-100 p-3 max-h-[75vh] overflow-y-auto">
        {isAuthenticated && (
          <div className="flex items-center gap-3 px-3 py-3 mb-2 bg-gray-50 rounded-xl">
            <img src={avatarUrl} alt="" className="w-9 h-9 rounded-xl object-cover" />
            <div>
              <p className="text-sm font-bold text-gray-900">{user?.fullName}</p>
              <p className="text-xs text-gray-400">{user?.email}</p>
            </div>
          </div>
        )}

        <div className="space-y-0.5">
          {NAV_LINKS.map((link) => (
            <Link key={link.path} to={link.path}
              className="flex items-center gap-2 px-3 py-2.5 text-[15px] font-semibold text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-xl transition-all"
            >
              {link.hot && <span className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0" />}
              {link.label}
            </Link>
          ))}
        </div>

        <div className="mt-2 pt-2 border-t border-gray-100 space-y-0.5">
          {isAuthenticated ? (
            <>
              <Link to="/saved" className="flex items-center gap-3 px-3 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 rounded-xl transition-all">
                <Heart className="w-4 h-4 text-gray-400" />
                Sản phẩm đã lưu
                {savedCount > 0 && <span className="ml-auto text-xs font-bold text-red-500">{savedCount}</span>}
              </Link>
              {user?.role === 'ROLE_ADMIN' && (
                <Link to="/admin/dashboard" className="flex items-center gap-3 px-3 py-2.5 text-sm font-bold text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
                  <LayoutDashboard className="w-4 h-4" /> Quản lý Admin
                </Link>
              )}
              <button type="button" onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-semibold text-red-500 hover:bg-red-50 rounded-xl transition-all">
                <LogOut className="w-4 h-4" /> Đăng xuất
              </button>
            </>
          ) : (
            <Link to="/login" className="flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold text-white bg-gray-900 hover:bg-gray-700 rounded-xl transition-all">
              <User className="w-4 h-4" /> Đăng nhập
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
  user: PropTypes.shape({ fullName: PropTypes.string, email: PropTypes.string, role: PropTypes.string }),
  avatarUrl: PropTypes.string.isRequired,
  NAV_LINKS: PropTypes.arrayOf(PropTypes.shape({ label: PropTypes.string.isRequired, path: PropTypes.string.isRequired })).isRequired,
  savedCount: PropTypes.number.isRequired,
  handleLogout: PropTypes.func.isRequired,
};
