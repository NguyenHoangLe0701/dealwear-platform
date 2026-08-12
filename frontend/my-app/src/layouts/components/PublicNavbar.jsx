import { useState, useEffect, useContext, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import { Menu, X, Search, ChevronDown, Heart, LogOut, LayoutDashboard, User, ShieldCheck, Sun, Moon, Package } from 'lucide-react';
import { AuthContext } from '../../store/AuthContext';
import { SavedProductsContext } from '../../store/SavedProductsContext';
import { useTheme } from '../../store/ThemeContext';
import { useProducts } from '../../store/ProductContext';
import SearchDropdown from '../../components/common/SearchDropdown';
import logoLight from '../../assets/logo DW-05.png';
import logoDark from '../../assets/logo DW-04.png';

const NAV_LINKS = [
  { label: 'Trang chủ', path: '/' },
  { label: 'Thương hiệu', path: '/shops' },
  { label: 'Sản phẩm', path: '/products' },
  { label: 'Secondhand', path: '/secondhand' },
  { label: 'Thời trang', path: '/products?category=Thời+trang' },
  { label: 'Hỗ trợ CSKH', path: '/support' },
];

// Ticker bar height = 30px. Navbar đặt ngay dưới ticker (top-[30px]).
const TICKER_HEIGHT = 30;

function getNavbarStyles(isTransparent, isDark) {
  let navBg = '';
  let logoText = isDark ? 'text-white' : 'text-gray-900';
  let logoSub = '';
  let searchWrap = '';
  let searchIcon = '';
  let searchBtn = '';
  let iconBtn = '';
  let loginBtn = '';
  let userBtn = '';
  let navDivider = '';
  let navActive = isDark ? 'text-brand-400' : 'text-brand-600';
  let navInactive = '';
  let navUnderline = '';

  if (isTransparent) {
    if (isDark) {
      navBg = 'bg-black/25 backdrop-blur-xl border-b border-white/5';
      logoSub = 'text-brand-300';
      searchWrap = 'bg-white/12 border-white/20 text-white placeholder:text-white/45 focus:bg-white/20 focus:border-white/40';
      searchIcon = 'text-white/50';
      searchBtn = 'bg-white/25 hover:bg-white/35 text-white';
      iconBtn = 'text-white/75 hover:text-white hover:bg-white/10';
      loginBtn = 'bg-white/15 border border-white/25 text-white hover:bg-white/25';
      userBtn = 'border-white/20 bg-white/12 hover:bg-white/22 text-white';
      navDivider = 'border-white/10';
      navInactive = 'text-white/65 hover:text-white';
      navUnderline = 'bg-white';
    } else {
      navBg = 'bg-white/35 backdrop-blur-xl border-b border-black/5';
      logoSub = 'text-brand-600';
      searchWrap = 'bg-black/8 border-black/12 text-gray-800 placeholder:text-gray-500 focus:bg-black/14 focus:border-black/25';
      searchIcon = 'text-gray-50';
      searchBtn = 'bg-gray-900/80 hover:bg-gray-900 text-white';
      iconBtn = 'text-gray-700 hover:text-gray-900 hover:bg-black/8';
      loginBtn = 'bg-gray-900/90 border border-gray-900/20 text-white hover:bg-gray-800';
      userBtn = 'border-black/10 bg-black/8 hover:bg-black/15 text-gray-900';
      navDivider = 'border-black/8';
      navInactive = 'text-gray-700 hover:text-gray-900';
      navUnderline = 'bg-gray-800';
    }
  } else if (isDark) {
    navBg = 'bg-surface-900/98 backdrop-blur-xl shadow-2xl shadow-black/30 border-b border-surface-800/80';
    logoSub = 'text-brand-400';
    searchWrap = 'bg-surface-800 border-surface-700 text-white placeholder:text-surface-500 focus:bg-surface-750 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20';
    searchIcon = 'text-surface-500';
    searchBtn = 'bg-brand-600 hover:bg-brand-700 text-white shadow-sm';
    iconBtn = 'text-surface-300 hover:text-white hover:bg-surface-800';
    loginBtn = 'bg-brand-600 text-white hover:bg-brand-700 shadow-md shadow-brand-600/25';
    userBtn = 'border-surface-700 bg-surface-800 hover:bg-surface-750 text-white';
    navDivider = 'border-surface-800';
    navInactive = 'text-surface-400 hover:text-white';
    navUnderline = 'bg-brand-400';
  } else {
    navBg = 'bg-white/98 backdrop-blur-xl shadow-lg shadow-black/8 border-b border-gray-200/60';
    logoSub = 'text-brand-600';
    searchWrap = 'bg-gray-100/90 border-transparent text-gray-900 placeholder:text-gray-400 focus:bg-white focus:border-brand-400 focus:ring-2 focus:ring-brand-400/15 focus:shadow-md';
    searchIcon = 'text-gray-400';
    searchBtn = 'bg-gray-900 hover:bg-brand-600 text-white shadow-sm';
    iconBtn = 'text-gray-600 hover:text-gray-900 hover:bg-gray-100';
    loginBtn = 'bg-gray-900 text-white hover:bg-brand-600 shadow-sm';
    userBtn = 'border-gray-200 bg-white hover:shadow-md text-gray-900';
    navDivider = 'border-gray-100';
    navInactive = 'text-gray-600 hover:text-gray-900';
    navUnderline = 'bg-brand-500';
  }

  const ddMenu = isDark
    ? 'bg-surface-900 border border-surface-800 shadow-[0_24px_60px_rgba(0,0,0,0.55)]'
    : 'bg-white border border-gray-100 shadow-[0_24px_60px_rgba(0,0,0,0.12)]';

  const ddItem = isDark
    ? 'text-surface-300 hover:bg-surface-800 hover:text-white'
    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900';

  const ddDivider = isDark ? 'bg-surface-800' : 'bg-gray-100';

  return {
    navBg, logoText, logoSub, searchWrap, searchIcon, searchBtn,
    iconBtn, loginBtn, userBtn, navDivider, navActive, navInactive,
    navUnderline, ddMenu, ddItem, ddDivider
  };
}

function checkIsActive(linkPath, location) {
  if (linkPath === '/') {
    return location.pathname === '/';
  }
  if (linkPath.includes('?')) {
    const parts = linkPath.split('?');
    return location.pathname === parts[0] && location.search.includes(parts[1]);
  }
  return location.pathname === linkPath && !location.search;
}

function DesktopUserMenu({ user, dropdownOpen, setDropdownOpen, dropdownRef, handleLogout, isDark, userBtn, ddMenu, ddItem, ddDivider }) {
  return (
    <div className="relative hidden sm:block" ref={dropdownRef}>
      <button type="button"
        onClick={() => setDropdownOpen(!dropdownOpen)}
        className={`flex items-center gap-2 pl-1.5 pr-3.5 py-1.5 rounded-full border transition-colors duration-200 ${userBtn}`}
      >
        <img loading="lazy"
          src={user?.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.fullName || 'User')}&background=10b981&color=fff`}
          alt="Avatar"
          className="w-8 h-8 rounded-full object-cover"
        />
        <span className="text-sm font-bold truncate max-w-[90px]">
          {user?.fullName?.split(' ').slice(-1)[0] || 'Người dùng'}
        </span>
        <ChevronDown className={`w-3.5 h-3.5 opacity-60 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
      </button>

      {dropdownOpen && (
        <div className={`absolute right-0 mt-3 w-64 rounded-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200 ${ddMenu}`}>
          <div className={`px-5 py-3 border-b mb-1 ${isDark ? 'border-surface-800' : 'border-gray-100'}`}>
            <p className={`text-sm font-black truncate ${isDark ? 'text-white' : 'text-gray-900'}`}>{user?.fullName}</p>
            <p className={`text-xs truncate mt-0.5 ${isDark ? 'text-surface-500' : 'text-gray-400'}`}>{user?.email}</p>
          </div>
          <Link to="/profile" className={`flex items-center gap-3 px-5 py-2.5 text-sm font-semibold transition-colors ${ddItem}`}>
            <User className="w-4 h-4 opacity-70" /> Hồ sơ của tôi
          </Link>
          <Link to="/saved" className={`flex items-center gap-3 px-5 py-2.5 text-sm font-semibold transition-colors ${ddItem}`}>
            <Heart className="w-4 h-4 opacity-70" /> Sản phẩm đã lưu
          </Link>
          {user?.role === 'ROLE_ADMIN' && (
            <Link to="/admin/dashboard" className={`flex items-center gap-3 p-3 rounded-xl transition-colors text-brand-500 ${isDark ? 'hover:bg-brand-500/10' : 'hover:bg-brand-50'}`}>
              <LayoutDashboard className="w-5 h-5" />
              <span className="font-semibold">Quản lý Admin</span>
            </Link>
          )}
          {user?.role === 'ROLE_AFFILIATE' && (
            <Link to="/affiliate" className={`flex items-center gap-3 p-3 rounded-xl transition-colors text-brand-500 ${isDark ? 'hover:bg-brand-500/10' : 'hover:bg-brand-50'}`}>
              <ShieldCheck className="w-5 h-5" />
              <span className="font-semibold">Quản lý Affiliate</span>
            </Link>
          )}
          {user?.role !== 'ROLE_ADMIN' && user?.role !== 'ROLE_AFFILIATE' && (
            <Link to="/affiliate-apply" className="flex items-center gap-3 px-5 py-2.5 text-sm font-semibold text-brand-500 hover:bg-brand-500/10 transition-colors">
              <ShieldCheck className="w-4 h-4" /> Trở thành đối tác
            </Link>
          )}
          <div className={`h-px my-1 mx-4 ${ddDivider}`} />
          <button type="button" onClick={handleLogout} className="w-full flex items-center gap-3 px-5 py-2.5 text-sm font-semibold text-rose-500 hover:bg-rose-500/10 transition-colors">
            <LogOut className="w-4 h-4" /> Đăng xuất
          </button>
        </div>
      )}
    </div>
  );
}

DesktopUserMenu.propTypes = {
  user: PropTypes.shape({
    avatarUrl: PropTypes.string,
    fullName: PropTypes.string,
    email: PropTypes.string,
    role: PropTypes.string,
  }),
  dropdownOpen: PropTypes.bool.isRequired,
  setDropdownOpen: PropTypes.func.isRequired,
  dropdownRef: PropTypes.shape({ current: PropTypes.any }).isRequired,
  handleLogout: PropTypes.func.isRequired,
  isDark: PropTypes.bool.isRequired,
  userBtn: PropTypes.string.isRequired,
  ddMenu: PropTypes.string.isRequired,
  ddItem: PropTypes.string.isRequired,
  ddDivider: PropTypes.string.isRequired,
};

function MobileMenu({ mobileOpen, searchQuery, setSearchQuery, handleSearch, isAuthenticated, user, handleLogout, isDark, showDropdown, setShowDropdown, searchResults, selectedIndex, setSelectedIndex, navigate }) {
  return (
    <div className={`lg:hidden overflow-hidden transition-[max-height] duration-300 ${mobileOpen ? 'max-h-[520px]' : 'max-h-0'}`}>
      <div className={`px-4 py-4 space-y-1 border-t ${
        isDark
          ? 'bg-surface-900/98 backdrop-blur-xl border-surface-800'
          : 'bg-white/98 backdrop-blur-xl border-gray-100'
      } shadow-2xl`}>

        {/* Mobile search */}
        <form onSubmit={handleSearch} className="relative mb-3">
          <Search className={`absolute left-3 top-[21px] -translate-y-1/2 w-4 h-4 ${isDark ? 'text-surface-500' : 'text-gray-400'}`} />
          <input
            type="text"
            value={searchQuery}
            aria-label="Tìm kiếm sản phẩm"
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => { if (searchResults && searchResults.length > 0) setShowDropdown(true); }}
            placeholder="Tìm kiếm..."
            className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border outline-none ${
              isDark
                ? 'bg-surface-800 border-surface-700 text-white placeholder:text-surface-500'
                : 'bg-gray-100 border-transparent text-gray-900 placeholder:text-gray-400'
            }`}
          />
          {showDropdown && searchResults && searchResults.length > 0 && (
            <SearchDropdown
              className="!static !mt-3 !shadow-none !border-none !bg-transparent"
              results={searchResults}
              selectedIndex={selectedIndex}
              query={searchQuery}
              onSelect={(item) => {
                navigate(item.path);
                setShowDropdown(false);
                setSearchQuery('');
              }}
              onHover={(idx) => setSelectedIndex(idx)}
            />
          )}
        </form>

        {!(showDropdown && searchResults && searchResults.length > 0) && (
          <div className="flex flex-col animate-fade-in space-y-1">
            {isAuthenticated && (
              <div className={`flex items-center gap-3 px-4 py-3 mb-2 rounded-xl ${isDark ? 'bg-surface-800' : 'bg-gray-50'}`}>
                <img loading="lazy"
                  src={user?.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.fullName || 'User')}&background=10b981&color=fff`}
                  alt="Avatar"
                  className="w-9 h-9 rounded-full"
                />
                <div>
                  <p className={`text-sm font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{user?.fullName}</p>
                  <p className={`text-xs ${isDark ? 'text-surface-400' : 'text-gray-500'}`}>{user?.email}</p>
                </div>
              </div>
            )}

            {NAV_LINKS.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-3 px-4 py-2.5 text-sm font-medium rounded-xl transition-colors ${
                  isDark ? 'text-surface-300 hover:bg-surface-800 hover:text-white' : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                {link.label}
              </Link>
            ))}

            <div className={`pt-2 border-t mt-2 ${isDark ? 'border-surface-800' : 'border-gray-100'}`}>
              {isAuthenticated ? (
                <>
                  <Link to="/profile" className={`flex items-center gap-3 px-4 py-2.5 text-sm font-medium rounded-xl transition-colors ${isDark ? 'text-surface-300 hover:bg-surface-800' : 'text-gray-700 hover:bg-gray-50'}`}>
                    <User className="w-4 h-4 opacity-60" /> Hồ sơ của tôi
                  </Link>
                  <button type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-rose-500 hover:bg-rose-500/10 rounded-xl transition-colors"
                  >
                    <LogOut className="w-4 h-4" /> Đăng xuất
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  className="flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl transition-colors"
                >
                  <User className="w-4 h-4" /> Đăng nhập
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

MobileMenu.propTypes = {
  mobileOpen: PropTypes.bool.isRequired,
  searchQuery: PropTypes.string.isRequired,
  setSearchQuery: PropTypes.func.isRequired,
  handleSearch: PropTypes.func.isRequired,
  isAuthenticated: PropTypes.bool.isRequired,
  user: PropTypes.shape({
    avatarUrl: PropTypes.string,
    fullName: PropTypes.string,
    email: PropTypes.string,
  }),
  handleLogout: PropTypes.func.isRequired,
  isDark: PropTypes.bool.isRequired,
  showDropdown: PropTypes.bool,
  setShowDropdown: PropTypes.func,
  searchResults: PropTypes.array,
  selectedIndex: PropTypes.number,
  setSelectedIndex: PropTypes.func,
  navigate: PropTypes.func,
};

export default function PublicNavbar() {
  'use no memo';
  const [scrolled, setScrolled] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const dropdownRef = useRef(null);
  const searchRef = useRef(null);

  const { user, isAuthenticated, logout } = useContext(AuthContext);
  const { savedCount } = useContext(SavedProductsContext);
  const { themeMode, toggleTheme } = useTheme();
  const { fetchProductsApi } = useProducts();

  const isDark = themeMode === 'dark';
  const isHome = location.pathname === '/';

  // Live product search debounced handler
  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      if (!searchQuery?.trim()) {
        setSearchResults([]);
        setShowDropdown(false);
        return;
      }
      try {
        const res = await fetchProductsApi({ keyword: searchQuery.trim(), page: 0, size: 6 });
        if (active && res?.success && Array.isArray(res?.data?.content)) {
          const items = res.data.content.map(p => ({
            id: `prod-${p.id}`,
            label: p.name,
            category: p.category || 'Sản phẩm',
            icon: Package,
            image: p.imageUrl || p.image || p.thumbnail || (Array.isArray(p.gallery) && p.gallery.length > 0 ? p.gallery[0] : null),
            price: p.dealwearPrice || p.price || p.shopPrice || 0,
            path: `/products/${p.id}`,
            meta: p.category ? `SẢN PHẨM • ${p.category}` : 'SẢN PHẨM'
          }));
          setSearchResults(items);
          setShowDropdown(true);
        }
      } catch (err) {
        console.warn('Navbar live search error:', err);
      }
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchQuery, fetchProductsApi]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Khi chuyển trang, lập tức cập nhật trạng thái cuộn và đóng các menu để tránh giật lag/layout shift
  useEffect(() => {
    const timer = setTimeout(() => {
      setScrolled(window.scrollY > 40);
      setIsHovered(false);
      setMobileOpen(false);
      setDropdownOpen(false);
      setShowDropdown(false);
    }, 0);
    return () => clearTimeout(timer);
  }, [location]);

  useEffect(() => {
    function handleOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setMobileOpen(false);
      setShowDropdown(false);
    }
  };

  // Trạng thái trong suốt trên trang chủ khi chưa cuộn
  const isTransparent = isHome && !scrolled;

  // Trạng thái thu gọn (chỉ ẩn hàng nav links bên dưới khi đã cuộn VÀ chuột không lia vào header)
  const isCollapsed = scrolled && !isHovered;

  const styles = getNavbarStyles(isTransparent, isDark);

  return (
    <nav
      className="fixed left-0 right-0 z-50 transition duration-300"
      style={{ top: `${TICKER_HEIGHT}px` }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className={`transition-colors duration-200 ${styles.navBg}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* ──── TOP ROW (Giữ nguyên kích thước và bố cục cố định h-[70px], không bao giờ bị thu nhỏ) ──── */}
          <div className="flex items-center justify-between gap-6 h-[70px]">

            {/* Logo chính thức to bằng chữ (h-[54px]) + Tên trang web + Slogan */}
            <Link to="/" className="flex items-center gap-3 shrink-0 group">
              <img loading="lazy"
                src={isDark ? logoDark : logoLight}
                alt="DealWear Logo"
                className="h-[54px] w-auto object-contain transition-transform duration-200 group-hover:scale-[0.98] group-hover:opacity-90"
              />
              <div className="flex flex-col justify-center pt-0.5 leading-none">
                <span className={`text-[20px] font-black tracking-tight transition-colors duration-200 ${styles.logoText}`}>
                  DealWear
                </span>
                <span className={`text-[11px] font-bold uppercase tracking-widest mt-1 transition-colors duration-200 ${styles.logoSub}`}>
                  DEALS TỐT NHẤT
                </span>
              </div>
            </Link>

            {/* Search */}
            <form onSubmit={handleSearch} className="hidden lg:flex flex-1 max-w-xl">
              <div className="relative w-full" ref={searchRef}>
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Search className={`w-4 h-4 transition-colors duration-200 ${styles.searchIcon}`} />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  aria-label="Tìm kiếm deal hot, sản phẩm, thương hiệu"
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => { if (searchResults.length > 0) setShowDropdown(true); }}
                  placeholder="Tìm kiếm deal hot, sản phẩm, thương hiệu..."
                  className={`w-full pl-11 pr-2 py-2 text-sm rounded-xl border outline-none transition-colors duration-200 ${styles.searchWrap}`}
                />
                <button
                  type="submit"
                  className={`absolute right-1.5 top-1.5 bottom-1.5 px-5 rounded-lg text-[11.5px] font-black uppercase tracking-wider transition duration-150 active:scale-[0.97] ${styles.searchBtn}`}
                >
                  Tìm kiếm
                </button>
                {showDropdown && (
                  <SearchDropdown
                    results={searchResults}
                    selectedIndex={selectedIndex}
                    query={searchQuery}
                    onSelect={(item) => {
                      navigate(item.path);
                      setShowDropdown(false);
                      setSearchQuery('');
                    }}
                    onHover={(idx) => setSelectedIndex(idx)}
                  />
                )}
              </div>
            </form>

            {/* Right actions */}
            <div className="flex items-center gap-1.5 shrink-0">

              {/* Theme Circle Ripple Toggle */}
              <button
                type="button"
                onClick={(e) => toggleTheme(e)}
                title={isDark ? 'Chuyển sang Chế độ Sáng' : 'Chuyển sang Chế độ Tối'}
                className={`p-2.5 rounded-xl transition-colors duration-200 ${styles.iconBtn}`}
              >
                {isDark ? (
                  <Sun className="w-5 h-5 text-amber-400 hover:rotate-90 transition-transform duration-300" />
                ) : (
                  <Moon className="w-5 h-5 text-indigo-600 hover:-rotate-12 transition-transform duration-300" />
                )}
              </button>

              {/* Saved */}
              <Link to="/saved" className={`relative p-2.5 rounded-xl transition-colors duration-200 ${styles.iconBtn}`}>
                <Heart className="w-5 h-5" />
                {savedCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white ring-2 ring-white dark:ring-surface-900">
                    {savedCount > 99 ? '99+' : savedCount}
                  </span>
                )}
              </Link>

              {/* Auth */}
              {isAuthenticated ? (
                <DesktopUserMenu
                  user={user}
                  dropdownOpen={dropdownOpen}
                  setDropdownOpen={setDropdownOpen}
                  dropdownRef={dropdownRef}
                  handleLogout={handleLogout}
                  isDark={isDark}
                  userBtn={styles.userBtn}
                  ddMenu={styles.ddMenu}
                  ddItem={styles.ddItem}
                  ddDivider={styles.ddDivider}
                />
              ) : (
                <Link
                  to="/login"
                  className={`hidden sm:inline-flex items-center gap-2 px-5 py-2 text-sm font-bold rounded-xl transition duration-200 hover:-translate-y-0.5 ${styles.loginBtn}`}
                >
                  <User className="w-4 h-4" />
                  Đăng nhập
                </Link>
              )}

              {/* Mobile toggle */}
              <button type="button" aria-label={mobileOpen ? 'Dóng menu' : 'Mở menu'} onClick={() => setMobileOpen(!mobileOpen)} className={`lg:hidden p-2.5 rounded-xl transition-colors ${styles.iconBtn}`}>
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* ──── BOTTOM ROW: Nav links (Chỉ ẩn dải link này khi cuộn trang) ──── */}
          <div className={`hidden lg:flex items-center justify-center overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out ${
            isCollapsed ? 'max-h-0 opacity-0 pointer-events-none' : `max-h-[40px] opacity-100 border-t ${styles.navDivider}`
          }`}>
            <div className="flex items-center gap-0.5 py-1">
              {NAV_LINKS.map((link) => {
                const isActive = checkIsActive(link.path, location);

                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`relative px-4 py-1.5 text-[13px] font-semibold transition-colors duration-200 rounded-lg group ${
                      isActive ? styles.navActive : styles.navInactive
                    }`}
                  >
                    {link.label}
                    <span className={`absolute bottom-0.5 left-4 right-4 h-0.5 rounded-full transition-transform duration-200 origin-center ${
                      isActive
                        ? `scale-x-100 ${styles.navUnderline}`
                        : `scale-x-0 group-hover:scale-x-100 opacity-60 ${styles.navUnderline}`
                    }`} />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ──── MOBILE MENU ──── */}
      <MobileMenu
        mobileOpen={mobileOpen}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        handleSearch={handleSearch}
        isAuthenticated={isAuthenticated}
        user={user}
        handleLogout={handleLogout}
        isDark={isDark}
        showDropdown={showDropdown}
        setShowDropdown={setShowDropdown}
        searchResults={searchResults}
        selectedIndex={selectedIndex}
        setSelectedIndex={setSelectedIndex}
        navigate={navigate}
      />
    </nav>
  );
}
