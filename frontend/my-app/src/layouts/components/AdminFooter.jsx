/**
 * Admin Footer — stays at the bottom of the content area.
 */
export default function AdminFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto px-6 py-4 border-t border-surface-700/30">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-surface-500">
        <p>© {year} DealWear Platform. All rights reserved.</p>
        <div className="flex items-center gap-4">
          <a href="#" className="hover:text-surface-300 transition-colors">Điều khoản</a>
          <a href="#" className="hover:text-surface-300 transition-colors">Chính sách</a>
          <a href="#" className="hover:text-surface-300 transition-colors">Hỗ trợ</a>
        </div>
      </div>
    </footer>
  );
}
