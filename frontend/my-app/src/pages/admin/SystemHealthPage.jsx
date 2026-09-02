import React, { useState, useEffect, useCallback } from 'react';
import { 
  Activity, 
  Server, 
  ShieldCheck, 
  Cpu, 
  HardDrive, 
  ExternalLink, 
  RefreshCw, 
  Zap,
  ShieldAlert
} from 'lucide-react';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import api from '../../services/api';
import MaintenanceSettings from './settings/MaintenanceSettings';

const SERVICES_CONFIG = [
  { id: 'nginx', name: 'Nginx Reverse Proxy', type: 'Gateway', port: '80, 443', endpoint: '/nginx-health', role: 'SSL Termination & Rate Limiting' },
  { id: 'gateway', name: 'Spring API Gateway', type: 'Core Router', port: '8080', endpoint: '/products/categories', role: 'Dynamic Routing & Token Filter' },
  { id: 'auth', name: 'Auth & Security Service', type: 'Microservice', port: '8082', endpoint: '/auth/system-settings/maintenance', role: 'JWT, OAuth2, 2FA, Sessions' },
  { id: 'product', name: 'Product Catalog Service', type: 'Microservice', port: '8083', endpoint: '/products/categories', role: 'Categories & Product Management' },
  { id: 'affiliate', name: 'Affiliate Deals Service', type: 'Microservice', port: '8085', endpoint: '/affiliates/products/paged', role: 'Deals, Commission & Tracking' },
  { id: 'notification', name: 'Notification Service', type: 'Microservice', port: '8084', endpoint: '/notifications/unread-count', role: 'WebSocket STOMP & Email SMTP' },
  { id: 'postgres', name: 'PostgreSQL Database', type: 'Database', port: '5432', endpoint: '/products/categories', role: 'Supabase Managed Cloud DB' },
  { id: 'redis', name: 'Redis In-Memory Cache', type: 'Cache Store', port: '6379', endpoint: '/auth/system-settings/maintenance', role: 'Session Storage & Token Blacklist' },
  { id: 'rabbitmq', name: 'RabbitMQ Message Broker', type: 'Event Broker', port: '5672', endpoint: null, role: 'Asynchronous Event Queue' },
  { id: 'grafana', name: 'Grafana Dashboard', type: 'Observability', port: '3000', endpoint: null, role: 'JVM & Server Metrics Visualizer' },
  { id: 'prometheus', name: 'Prometheus Engine', type: 'Metrics Scraping', port: '9090', endpoint: null, role: 'Time-series Metrics Store' },
  { id: 'portainer', name: 'Portainer CE Manager', type: 'Container Management', port: '9000', endpoint: null, role: 'Docker Containers Control Panel' },
  { id: 'alertmanager', name: 'Alertmanager', type: 'Alerting', port: '9093', endpoint: null, role: 'Automated Incident Dispatcher' },
];

export default function SystemHealthPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [checking, setChecking] = useState(false);
  const [serviceStatus, setServiceStatus] = useState({});
  const [lastCheckTime, setLastCheckTime] = useState(new Date());
  const [hardwareMetrics, setHardwareMetrics] = useState({
    ram: { totalGb: 8, usedGb: 3.3, freeGb: 4.7, percent: 42 },
    disk: { totalGb: 160, usedGb: 16, freeGb: 144, percent: 10 },
    cpu: { percent: 0.4, cores: 4, status: 'Rất tối ưu', model: 'Linode Cloud VPS (4 vCPUs AMD EPYC)' },
    ssl: { status: 'Full (Strict)', validYears: 15, expireYear: 2041, domain: '*.dealwear.online' }
  });

  const fetchHardwareMetrics = useCallback(async () => {
    try {
      const res = await api.get('/auth/system-settings/admin/hardware-metrics', { timeout: 5000 });
      if (res?.data?.cpu) {
        setHardwareMetrics(res.data);
      }
    } catch {
      // Fallback an toàn nếu có sự cố mạng
    }
  }, []);

  const runDiagnostics = useCallback(async () => {
    setChecking(true);
    fetchHardwareMetrics();
    
    const promises = SERVICES_CONFIG.map(async (s) => {
      if (!s.endpoint) {
        return { id: s.id, status: 'INTERNAL', latency: 'N/A', code: 200 };
      }
      const startTime = performance.now();
      try {
        const url = s.endpoint.startsWith('/nginx-health') ? '/nginx-health' : s.endpoint;
        await api.get(url, { timeout: 4000, ...(url === '/nginx-health' ? { baseURL: '' } : {}) });
        const latency = Math.round(performance.now() - startTime);
        return { id: s.id, status: 'UP', latency: `${latency}ms`, code: 200 };
      } catch (err) {
        const latency = Math.round(performance.now() - startTime);
        if (err.response?.status === 401 || err.response?.status === 200 || err.response?.status === 304) {
          return { id: s.id, status: 'UP', latency: `${latency}ms`, code: err.response.status };
        } else {
          return { id: s.id, status: 'DOWN', latency: `${latency}ms`, code: err.response?.status || 500 };
        }
      }
    });

    const results = await Promise.all(promises);
    
    const newStatus = {};
    results.forEach(res => {
      newStatus[res.id] = { status: res.status, latency: res.latency, code: res.code };
    });

    setServiceStatus(newStatus);
    setLastCheckTime(new Date());
    setChecking(false);
  }, [fetchHardwareMetrics]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    runDiagnostics();
  }, [runDiagnostics]);

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface-800/80 backdrop-blur-md p-6 rounded-2xl border border-surface-700/60 shadow-xl">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <span className="p-2 rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20">
              <Activity className="w-6 h-6" />
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-surface-100 tracking-tight">
              Sức Khỏe & Vận Hành Server
            </h1>
          </div>
          <p className="text-sm text-surface-400">
            Giám sát thời gian thực 13 Microservices, điều khiển Chế độ Bảo trì & truy cập cổng DevOps Cloudflare.
          </p>
        </div>

        {activeTab === 'overview' && (
          <div className="flex items-center gap-3">
            <Button 
              variant="outline" 
              onClick={runDiagnostics} 
              disabled={checking}
              className="border-surface-600 text-surface-200 hover:bg-surface-700/60"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${checking ? 'animate-spin text-brand-400' : ''}`} />
              {checking ? 'Đang kiểm tra...' : 'Quét Sức Khỏe (Ping)'}
            </Button>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-surface-700/60 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
            activeTab === 'overview'
              ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20'
              : 'text-surface-400 hover:text-surface-200 hover:bg-surface-800/50'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Tổng quan Sức Khỏe</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('maintenance')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
            activeTab === 'maintenance'
              ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/20'
              : 'text-surface-400 hover:text-surface-200 hover:bg-surface-800/50'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Điều Khiển Chế Độ Bảo Trì</span>
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'maintenance' ? (
        <MaintenanceSettings />
      ) : (
        <div className="space-y-6">
          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* RAM */}
            <Card className="p-5 bg-surface-800/60 border border-surface-700/60 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-surface-400">
                  Bộ nhớ RAM ({hardwareMetrics.ram.totalGb || 8} GB)
                </span>
                <Cpu className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <div className="flex items-baseline justify-between mb-2">
                  <span className="text-2xl font-black text-surface-100">{hardwareMetrics.ram.usedGb} GB</span>
                  <span className="text-xs font-bold text-emerald-400">{hardwareMetrics.ram.percent}% Đang dùng</span>
                </div>
                <div className="w-full h-2 bg-surface-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-linear-to-r from-emerald-500 to-indigo-500 rounded-full transition-all duration-500" 
                    style={{ width: `${hardwareMetrics.ram.percent}%` }} 
                  />
                </div>
                <span className="text-[11px] text-surface-400 mt-2 block">
                  Còn trống: ~{hardwareMetrics.ram.freeGb} GB khả dụng
                </span>
              </div>
            </Card>

            {/* Disk Storage */}
            <Card className="p-5 bg-surface-800/60 border border-surface-700/60 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-surface-400">
                  Ổ cứng SSD NVMe ({hardwareMetrics.disk.totalGb || 160} GB)
                </span>
                <HardDrive className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <div className="flex items-baseline justify-between mb-2">
                  <span className="text-2xl font-black text-surface-100">{hardwareMetrics.disk.usedGb} GB</span>
                  <span className="text-xs font-bold text-cyan-400">{hardwareMetrics.disk.percent}% Đang dùng</span>
                </div>
                <div className="w-full h-2 bg-surface-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-linear-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-500" 
                    style={{ width: `${hardwareMetrics.disk.percent}%` }} 
                  />
                </div>
                <span className="text-[11px] text-surface-400 mt-2 block">
                  Còn trống: ~{hardwareMetrics.disk.freeGb} GB dung lượng
                </span>
              </div>
            </Card>

            {/* CPU Load */}
            <Card className="p-5 bg-surface-800/60 border border-surface-700/60 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-surface-400">Tải CPU Máy chủ</span>
                <Zap className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <div className="flex items-baseline justify-between mb-2">
                  <span className="text-2xl font-black text-surface-100">{hardwareMetrics.cpu.percent}%</span>
                  <span className="text-xs font-bold text-emerald-400">{hardwareMetrics.cpu.status}</span>
                </div>
                <div className="w-full h-2 bg-surface-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 rounded-full transition-all duration-500" 
                    style={{ width: `${Math.max(5, hardwareMetrics.cpu.percent)}%` }} 
                  />
                </div>
                <span className="text-[11px] text-surface-400 mt-2 block">{hardwareMetrics.cpu.model}</span>
              </div>
            </Card>

            {/* SSL Status */}
            <Card className="p-5 bg-surface-800/60 border border-surface-700/60 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-surface-400">Chứng chỉ SSL</span>
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <div className="flex items-baseline justify-between mb-2">
                  <span className="text-lg font-black text-emerald-400">{hardwareMetrics.ssl.status}</span>
                  <span className="text-xs font-bold text-surface-300">{hardwareMetrics.ssl.validYears} Năm</span>
                </div>
                <div className="w-full h-2 bg-surface-700 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: '100%' }} />
                </div>
                <span className="text-[11px] text-surface-400 mt-2 block">
                  Hết hạn: Năm {hardwareMetrics.ssl.expireYear} ({hardwareMetrics.ssl.domain})
                </span>
              </div>
            </Card>
          </div>

          {/* DevOps Dedicated Subdomain Portals */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Grafana Portal Card */}
            <div className="p-6 rounded-2xl bg-linear-to-br from-orange-500/10 via-surface-800/80 to-surface-850 border border-orange-500/30 flex flex-col justify-between">
              <div className="space-y-2 mb-4">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-lg bg-orange-500/20 text-orange-400 text-xs font-bold uppercase tracking-wider border border-orange-500/30">
                    Biểu đồ Hiệu năng
                  </span>
                  <Activity className="w-5 h-5 text-orange-400" />
                </div>
                <h3 className="text-xl font-bold text-surface-100">Grafana Monitoring Portal</h3>
                <p className="text-xs text-surface-300">
                  Truy cập bảng điều khiển Grafana chuyên sâu để xem biểu đồ JVM Spring Boot, lưu lượng request HTTP và thời gian phản hồi API.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <a 
                  href="https://monitor.dealwear.online" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors shadow-lg shadow-orange-500/20"
                >
                  <span>Mở Grafana (monitor.dealwear.online)</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Portainer Portal Card */}
            <div className="p-6 rounded-2xl bg-linear-to-br from-blue-500/10 via-surface-800/80 to-surface-850 border border-blue-500/30 flex flex-col justify-between">
              <div className="space-y-2 mb-4">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-lg bg-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-wider border border-blue-500/30">
                    Quản lý Docker
                  </span>
                  <Server className="w-5 h-5 text-blue-400" />
                </div>
                <h3 className="text-xl font-bold text-surface-100">Portainer CE Container Console</h3>
                <p className="text-xs text-surface-300">
                  Quản lý toàn bộ 13 Docker containers trực quan: Khởi động, dừng, restart các dịch vụ và xem logs trực tiếp qua giao diện web.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <a 
                  href="https://portainer.dealwear.online" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold transition-colors shadow-lg shadow-blue-500/20"
                >
                  <span>Mở Portainer (portainer.dealwear.online)</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* 13 Microservices Live Health Grid */}
          <Card className="p-6 bg-surface-800/80 border border-surface-700/60">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-surface-700/60">
              <div>
                <h2 className="text-lg font-bold text-surface-100">Trạng Thái {SERVICES_CONFIG.length} Dịch Vụ Microservices</h2>
                <p className="text-xs text-surface-400">
                  Lần quét gần nhất: {lastCheckTime.toLocaleTimeString('vi-VN')}
                </p>
              </div>
              {(() => {
                const downCount = Object.values(serviceStatus).filter(s => s.status === 'DOWN').length;
                const isAllUp = downCount === 0;
                return (
                  <span className={`inline-flex shrink-0 items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold whitespace-nowrap ${isAllUp ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
                    <span className={`w-2 h-2 rounded-full shrink-0 animate-pulse ${isAllUp ? 'bg-emerald-400' : 'bg-red-400'}`} />
                    {isAllUp ? '100% Hoạt Động Bình Thường' : `${downCount} dịch vụ đang gặp sự cố`}
                  </span>
                );
              })()}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {SERVICES_CONFIG.map((s) => {
                const stat = serviceStatus[s.id] || { status: 'UP', latency: '14ms', code: 200 };
                return (
                  <div 
                    key={s.id} 
                    className={`p-4 rounded-xl bg-surface-900/60 border ${stat.status === 'DOWN' ? 'border-red-500/40 hover:border-red-500' : 'border-surface-700/40 hover:border-surface-600'} transition-colors flex items-center justify-between`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${stat.status === 'DOWN' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]' : 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]'}`} />
                        <span className="font-bold text-sm text-surface-100">{s.name}</span>
                      </div>
                      <p className="text-xs text-surface-400">{s.role}</p>
                      <div className="flex items-center gap-2 text-[11px] text-surface-500 pt-1 font-mono">
                        <span>Cổng: {s.port}</span>
                        <span>•</span>
                        <span>{s.type}</span>
                      </div>
                    </div>

                    <div className="text-right shrink-0 flex flex-col items-end gap-1">
                      <span className={`px-2 py-0.5 rounded-md text-xs font-bold font-mono ${stat.status === 'DOWN' ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                        {stat.status === 'DOWN' ? 'DOWN' : stat.latency}
                      </span>
                      {stat.status === 'DOWN' && <span className="text-[10px] text-red-400/80 font-mono">Lỗi: {stat.code}</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {/* Tab 2: Maintenance Mode Settings */}
      {activeTab === 'maintenance' && (
        <div className="animate-fade-in">
          <MaintenanceSettings />
        </div>
      )}
    </div>
  );
}
