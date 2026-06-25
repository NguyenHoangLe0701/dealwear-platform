import { useEffect } from 'react';
import { Check, Palette, Save } from 'lucide-react';
import Button from '../../components/ui/Button';
import { useTheme, PRESET_COLORS } from '../../store/ThemeContext';
import { toast } from 'react-hot-toast';

export default function AppearanceSettings() {
  const { themeMode, setThemeMode, brandColor, setBrandColor, saveSettings, resetSettings } = useTheme();

  useEffect(() => {
    // Cleanup on unmount: if they didn't save, this will revert to the saved state in localStorage.
    return () => {
      resetSettings();
    };
  }, [resetSettings]);

  const handleSave = () => {
    saveSettings();
    toast.custom((t) => (
      <div className={`${t.visible ? 'animate-enter' : 'animate-leave'} flex flex-col items-center bg-surface-900 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.15)] pointer-events-auto p-8 w-[420px] mt-[20vh] border border-surface-700 text-surface-100`}>
        <div className={`w-[84px] h-[84px] rounded-full border-[4px] flex items-center justify-center mb-5 mt-2 border-green-100`}>
          <Check className="w-12 h-12 text-green-500" strokeWidth={2.5} />
        </div>
        <h2 className="text-[26px] font-semibold mb-3 text-center tracking-tight text-surface-50">
          Thành công!
        </h2>
        <p className="text-[15px] text-center mb-8 px-4 leading-relaxed text-surface-400">
          Đã lưu cài đặt giao diện thành công!
        </p>
        <div className="flex gap-3 justify-center w-full mt-2">
          <Button 
            className="px-10 py-2.5 text-white font-medium text-[15px] rounded-md shadow-sm transition-colors bg-blue-500 hover:bg-blue-600" 
            onClick={() => toast.remove(t.id)}
          >
            OK
          </Button>
        </div>
      </div>
    ), { id: 'appearance-save-success', duration: 5000, position: 'top-center' });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="p-6 bg-white dark:bg-surface-800 dark:border-surface-700">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-brand-500/10 rounded-xl">
            <Palette className="w-5 h-5 text-brand-500" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white dark:text-surface-100">Màu sắc chủ đạo</h3>
            <p className="text-sm text-gray-500 dark:text-surface-400">Chọn màu sắc thương hiệu cá nhân của bạn</p>
          </div>
        </div>
        
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
          {PRESET_COLORS.map((color) => (
            <button type="button"
              key={color.hex}
              onClick={() => setBrandColor(color.hex)}
              className={`
                group relative flex flex-col items-center gap-2 p-3 rounded-2xl transition-all duration-300
                ${brandColor === color.hex ? 'bg-gray-50 dark:bg-surface-700 dark:ring-surface-600' : 'hover:bg-gray-50 dark:hover:bg-surface-800 dark:hover:bg-surface-700/40'}
              `}
            >
              <div 
                className="w-12 h-12 rounded-xl shadow-inner flex items-center justify-center transition-transform group-hover:scale-110"
                style={{ backgroundColor: color.hex }}
              >
                {brandColor === color.hex && <Check className="w-6 h-6 text-white drop-shadow-md" />}
              </div>
              <span className={`text-[10px] font-bold uppercase tracking-widest ${brandColor === color.hex ? 'text-brand-500' : 'text-gray-500 dark:text-surface-400'}`}>
                {color.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {['light', 'dark'].map((mode) => (
          <button type="button" 
            key={mode}
            onClick={() => setThemeMode(mode)}
            className={`
              relative overflow-hidden p-6 rounded-3xl border-2 transition-all duration-300 text-left group
              ${themeMode === mode ? 'border-brand-500 bg-white dark:bg-surface-800 shadow-lg shadow-brand-500/10' : 'border-gray-100 dark:border-surface-800 bg-gray-50 dark:bg-surface-900 hover:border-gray-200 dark:hover:border-surface-700 hover:bg-gray-100 dark:hover:bg-surface-800'}
            `}
          >
            <div className={`h-32 rounded-2xl mb-5 shadow-inner overflow-hidden flex flex-col ${mode === 'dark' ? 'bg-surface-900 border border-surface-700' : 'bg-slate-50 border border-gray-200 dark:border-surface-700'}`}>
              <div className={`h-6 w-full ${mode === 'dark' ? 'bg-surface-800 border-b border-surface-700' : 'bg-slate-200 border-b border-gray-300 dark:border-surface-600'} flex items-center px-3 gap-1.5`}>
                <div className="w-2 h-2 rounded-full bg-red-400" />
                <div className="w-2 h-2 rounded-full bg-yellow-400" />
                <div className="w-2 h-2 rounded-full bg-green-400" />
              </div>
              <div className="p-4 space-y-3 flex-1">
                <div className={`h-3 w-3/4 rounded-full ${mode === 'dark' ? 'bg-brand-500/30' : 'bg-brand-500/20'}`} />
                <div className={`h-2 w-1/2 rounded-full ${mode === 'dark' ? 'bg-surface-700' : 'bg-slate-300'}`} />
                <div className="flex-1" />
                <div className="h-6 w-16 bg-brand-500 rounded-lg" />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className={`font-bold text-lg ${themeMode === mode ? 'text-gray-900 dark:text-white dark:text-surface-100' : 'text-gray-500 dark:text-surface-400'}`}>
                  {mode === 'dark' ? 'Giao diện Tối' : 'Giao diện Sáng'}
                </p>
                <p className="text-sm text-gray-500 dark:text-surface-500 mt-1">
                  {mode === 'dark' ? 'Dịu mắt, phù hợp môi trường thiếu sáng' : 'Tươi sáng, rõ ràng, dễ đọc'}
                </p>
              </div>
              {themeMode === mode && (
                <div className="w-6 h-6 rounded-full bg-brand-500 flex items-center justify-center shadow-lg shadow-brand-500/30">
                  <Check className="w-4 h-4 text-white" />
                </div>
              )}
            </div>
          </button>
        ))}
      </div>
      
      <div className="flex justify-end pt-4">
        <Button variant="primary" icon={Save} onClick={handleSave} className="px-8 shadow-xl shadow-brand-500/20">
          Lưu giao diện
        </Button>
      </div>
    </div>
  );
}
