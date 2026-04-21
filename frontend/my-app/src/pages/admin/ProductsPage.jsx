/**
 * ProductsPage — product management with CRUD, search, filter.
 */
import { useState, useMemo } from 'react';
import { Plus, Search, Edit2, Trash2, ExternalLink, Filter } from 'lucide-react';
import { Card, Button, Badge, Table, Modal, Input } from '../../components/ui';
import { mockProducts } from '../../constants/dashboardData';
import { formatCurrency } from '../../utils/formatters';

const statusLabels = { active: 'Đang bán', pending: 'Chờ duyệt', inactive: 'Ngưng bán' };
const categories = ['Tất cả', 'Thời trang', 'Điện tử', 'Mỹ phẩm', 'Phụ kiện', 'Gia dụng'];

export default function ProductsPage() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Tất cả');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const filtered = useMemo(() => {
    return mockProducts.filter((p) => {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
                          p.sku.toLowerCase().includes(search.toLowerCase());
      const matchCat = categoryFilter === 'Tất cả' || p.category === categoryFilter;
      return matchSearch && matchCat;
    });
  }, [search, categoryFilter]);

  const openAdd = () => { setEditingProduct(null); setModalOpen(true); };
  const openEdit = (p) => { setEditingProduct(p); setModalOpen(true); };

  const columns = [
    {
      key: 'name',
      label: 'Sản phẩm',
      render: (v, row) => (
        <div>
          <p className="font-medium text-surface-200">{v}</p>
          <p className="text-xs text-surface-500 mt-0.5">SKU: {row.sku}</p>
        </div>
      ),
    },
    { key: 'category', label: 'Danh mục', className: 'hidden md:table-cell', cellClassName: 'hidden md:table-cell' },
    { key: 'price', label: 'Giá', render: (v) => formatCurrency(v) },
    { key: 'commission', label: 'Hoa hồng', render: (v) => <Badge variant="brand">{v}%</Badge> },
    { key: 'stock', label: 'Tồn kho', className: 'hidden lg:table-cell', cellClassName: 'hidden lg:table-cell',
      render: (v) => <span className={v === 0 ? 'text-danger-400 font-semibold' : 'text-surface-300'}>{v}</span> },
    { key: 'status', label: 'Trạng thái', render: (v) => <Badge status={v}>{statusLabels[v]}</Badge> },
    {
      key: 'actions',
      label: '',
      render: (_, row) => (
        <div className="flex items-center gap-1">
          <button onClick={(e) => { e.stopPropagation(); openEdit(row); }} className="p-1.5 rounded-lg text-surface-400 hover:text-brand-400 hover:bg-surface-700 transition-colors" title="Sửa">
            <Edit2 className="w-4 h-4" />
          </button>
          <a href={row.shopeeUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="p-1.5 rounded-lg text-surface-400 hover:text-info-400 hover:bg-surface-700 transition-colors" title="Shopee">
            <ExternalLink className="w-4 h-4" />
          </a>
          <button onClick={(e) => e.stopPropagation()} className="p-1.5 rounded-lg text-surface-400 hover:text-danger-400 hover:bg-surface-700 transition-colors" title="Xóa">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-100">Quản lý sản phẩm</h1>
          <p className="text-sm text-surface-400 mt-1">{mockProducts.length} sản phẩm trong hệ thống</p>
        </div>
        <Button icon={Plus} onClick={openAdd}>Thêm sản phẩm</Button>
      </div>

      {/* Filters */}
      <Card padding="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo tên hoặc SKU..."
              className="w-full pl-10 pr-4 py-2 text-sm rounded-lg bg-surface-800/60 border border-surface-700 text-surface-200 placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            <Filter className="w-4 h-4 text-surface-500 flex-shrink-0" />
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-all ${
                  categoryFilter === cat
                    ? 'bg-brand-600 text-white'
                    : 'bg-surface-700/50 text-surface-400 hover:text-surface-200 hover:bg-surface-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card padding="p-0">
        <Table columns={columns} data={filtered} emptyMessage="Không tìm thấy sản phẩm phù hợp" />
      </Card>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingProduct ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Hủy</Button>
            <Button onClick={() => setModalOpen(false)}>
              {editingProduct ? 'Cập nhật' : 'Thêm mới'}
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input id="prod-name" label="Tên sản phẩm" defaultValue={editingProduct?.name} placeholder="Nhập tên sản phẩm" className="sm:col-span-2" />
          <Input id="prod-sku" label="SKU" defaultValue={editingProduct?.sku} placeholder="VD: HW-001" />
          <Input id="prod-category" label="Danh mục" defaultValue={editingProduct?.category} placeholder="Thời trang" />
          <Input id="prod-price" label="Giá bán (VNĐ)" type="number" defaultValue={editingProduct?.price} placeholder="450000" />
          <Input id="prod-commission" label="% Hoa hồng" type="number" defaultValue={editingProduct?.commission} placeholder="15" />
          <Input id="prod-stock" label="Tồn kho" type="number" defaultValue={editingProduct?.stock} placeholder="100" />
          <Input id="prod-shopee" label="Link Shopee" defaultValue={editingProduct?.shopeeUrl} placeholder="https://shopee.vn/..." />
        </div>
      </Modal>
    </div>
  );
}
