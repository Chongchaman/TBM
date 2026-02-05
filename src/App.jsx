import React, { useState, useEffect } from 'react';
import { 
  BarChart3, Package, Layers, Droplet, AlertTriangle, 
  Wifi, WifiOff, Save, Plus, User, LogOut, ChevronRight,
  ClipboardList, Settings, Database, ShieldCheck, RefreshCw
} from 'lucide-react';

/**
 * TBM CONSTRUCTION MANAGEMENT SYSTEM
 */

// ใส่ URL จาก Google Apps Script ที่ได้จากขั้นตอนที่ 1
const API_URL = import.meta.env.VITE_GAS_URL || 'https://script.google.com/macros/s/AKfycbxuJQbxHms5Az-rmTC-XRmCGoWduYddEXFuy42POGb6V6G3AfMBiGyZUpiSbYicUpct/exec';

const i18n = {
  th: {
    dashboard: 'แดชบอร์ด',
    segmentStock: 'สต็อกเซกเมนต์',
    ringAssembly: 'บันทึกการประกอบริง',
    consumable: 'วัสดุสิ้นเปลือง',
    alert: 'การแจ้งเตือน',
    sync: 'ซิงค์ข้อมูล',
    settings: 'ตั้งค่าระบบ',
    save: 'บันทึกข้อมูล',
    online: 'เชื่อมต่อแล้ว',
    offline: 'ออฟไลน์',
    ringNo: 'หมายเลขริง (Ring No.)',
    serialPlaceholder: 'ระบุ Serial No.',
    loading: 'กำลังโหลดข้อมูล...',
    error: 'เกิดข้อผิดพลาด'
  },
  en: {
    dashboard: 'Dashboard',
    segmentStock: 'Segment Stock',
    ringAssembly: 'Ring Assembly',
    consumable: 'Consumables',
    alert: 'Alerts',
    sync: 'Sync Data',
    settings: 'Settings',
    save: 'Save Record',
    online: 'Online',
    offline: 'Offline',
    ringNo: 'Ring Number',
    serialPlaceholder: 'Enter Serial No.',
    loading: 'Loading...',
    error: 'Error occurred'
  }
};

const App = () => {
  const [lang, setLang] = useState('th');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncing, setSyncing] = useState(false);
  const [user, setUser] = useState({ name: 'Somchai (Engineer)', role: 'Admin' });
  const t = i18n[lang];

  const [stock, setStock] = useState([]);
  const [assemblyForm, setAssemblyForm] = useState({
    ringNo: '',
    segments: { O1: '', O2: '', O3: '', T1: '', T2: '', K1: '' }
  });

  // 1. ดึงข้อมูลครั้งแรกเมื่อเปิด App
  useEffect(() => {
    fetchInitialData();
    window.addEventListener('online', () => setIsOnline(true));
    window.addEventListener('offline', () => setIsOnline(false));
    return () => {
      window.removeEventListener('online', () => setIsOnline(true));
      window.removeEventListener('offline', () => setIsOnline(false));
    };
  }, []);

  const fetchInitialData = async () => {
    if (!isOnline) return;
    setSyncing(true);
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      if (data.Segment_Stock) setStock(data.Segment_Stock);
      console.log("Data loaded from Google Sheets");
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setSyncing(false);
    }
  };

  // 2. ฟังก์ชันส่งข้อมูลไปยัง Google Sheets
  const handleSync = async () => {
    const pendingData = JSON.parse(localStorage.getItem('tbm_pending') || '[]');
    if (pendingData.length === 0) return;

    setSyncing(true);
    try {
      for (const item of pendingData) {
        await fetch(API_URL, {
          method: 'POST',
          mode: 'no-cors', // สำคัญ: GAS มักติด CORS ต้องใช้ no-cors หรือจัดการที่ตัว GAS
          body: JSON.stringify({
            sheet: 'Ring_Assembly',
            values: [
              item.id, 
              item.ringNo, 
              item.segments.O1, 
              item.segments.O2, 
              item.segments.O3, 
              item.segments.T1, 
              item.segments.T2, 
              item.segments.K1,
              'Completed',
              item.timestamp,
              item.user
            ]
          })
        });
      }
      localStorage.setItem('tbm_pending', '[]'); // เคลียร์คิวเมื่อส่งเสร็จ
      alert("ข้อมูลถูก Sync ลง Google Sheets เรียบร้อยแล้ว");
    } catch (err) {
      console.error("Sync error:", err);
    } finally {
      setSyncing(false);
      fetchInitialData(); // อัปเดต UI อีกครั้ง
    }
  };

  const saveRecord = () => {
    if (!assemblyForm.ringNo) return alert("กรุณาระบุหมายเลขริง");
    
    const record = {
      ...assemblyForm,
      id: Date.now(),
      timestamp: new Date().toISOString(),
      user: user.name
    };

    const pendingData = JSON.parse(localStorage.getItem('tbm_pending') || '[]');
    pendingData.push(record);
    localStorage.setItem('tbm_pending', JSON.stringify(pendingData));
    
    setAssemblyForm({ ringNo: '', segments: { O1: '', O2: '', O3: '', T1: '', T2: '', K1: '' } });
    
    if (isOnline) {
      handleSync();
    } else {
      alert("บันทึกข้อมูลสำเร็จ (ออฟไลน์) ข้อมูลจะซิงค์เมื่อมีเน็ต");
    }
  };

  const StatCard = ({ title, value, unit, color }) => (
    <div className="bg-white p-4 rounded-2xl border shadow-sm">
      <p className="text-xs font-bold text-slate-400 uppercase">{title}</p>
      <div className="flex items-baseline gap-2 mt-1">
        <span className={`text-2xl font-black ${color}`}>{value}</span>
        <span className="text-xs text-slate-500">{unit}</span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <aside className="fixed left-0 top-0 h-full w-64 bg-slate-900 text-white hidden lg:flex flex-col z-50">
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center font-bold">TBM</div>
          <div>
            <h1 className="text-sm font-bold">TBM DIGI-SITE</h1>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest">Enterprise v1.2</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2 mt-4">
          {[
            { id: 'dashboard', icon: <BarChart3 size={18}/>, label: t.dashboard },
            { id: 'stock', icon: <Package size={18}/>, label: t.segmentStock },
            { id: 'assembly', icon: <Layers size={18}/>, label: t.ringAssembly },
            { id: 'consumable', icon: <Droplet size={18}/>, label: t.consumable },
            { id: 'settings', icon: <Settings size={18}/>, label: t.settings },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === item.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
            >
              {item.icon}
              <span className="text-sm font-semibold">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-xl mb-4">
            <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400"><User size={16}/></div>
            <div className="flex-1 overflow-hidden">
              <p className="text-xs font-bold truncate">{user.name}</p>
              <p className="text-[10px] text-slate-500">{user.role}</p>
            </div>
          </div>
          <button onClick={() => setLang(lang === 'th' ? 'en' : 'th')} className="w-full py-2 text-xs font-bold border border-slate-700 rounded-lg hover:bg-slate-800 transition-colors">
             SWITCH TO {lang === 'th' ? 'ENGLISH' : 'ภาษาไทย'}
          </button>
        </div>
      </aside>

      <main className="lg:ml-64 pb-24 lg:pb-8">
        <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b px-4 lg:px-8 py-4 flex items-center justify-between">
          <h2 className="text-lg font-black text-slate-800 uppercase tracking-tight lg:hidden">TBM SITE</h2>
          <div className="hidden lg:block">
            <h2 className="text-xl font-black text-slate-800">{t[activeTab]}</h2>
            <p className="text-xs text-slate-500">Project: East-Tunnel Line Extension</p>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] sm:text-xs font-bold transition-all ${isOnline ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100 animate-pulse'}`}>
              {isOnline ? <Wifi size={14}/> : <WifiOff size={14}/>}
              <span>{isOnline ? t.online : t.offline}</span>
            </div>
            
            <button 
              onClick={handleSync}
              disabled={syncing}
              className="p-2 bg-white border rounded-xl hover:bg-slate-50 transition-colors relative"
            >
              <RefreshCw size={18} className={`${syncing ? 'animate-spin text-blue-500' : 'text-slate-600'}`}/>
            </button>
          </div>
        </header>

        <div className="p-4 lg:p-8 max-w-6xl mx-auto space-y-6">
          {activeTab === 'dashboard' && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard title="Rings Installed" value="1,245" unit="Rings" color="text-slate-900" />
              <StatCard title="Daily Progress" value="+8" unit="Rings/Day" color="text-blue-600" />
              <StatCard title="Critical Stock" value="2" unit="Items" color="text-rose-500" />
              <StatCard title="TBM Health" value="98" unit="%" color="text-emerald-500" />

              <div className="col-span-2 lg:col-span-3 bg-white p-6 rounded-3xl border shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold flex items-center gap-2"><ClipboardList size={18} className="text-blue-500"/> Activity Log</h3>
                  <button className="text-xs text-blue-600 font-bold hover:underline">View All</button>
                </div>
                <div className="space-y-4">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="flex items-start gap-4 p-3 hover:bg-slate-50 rounded-2xl transition-colors border border-transparent hover:border-slate-100">
                      <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-500 shrink-0"><Layers size={20}/></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold truncate text-slate-800 underline decoration-blue-200">Ring R-{1245-i} Completed</p>
                        <p className="text-xs text-slate-500">Verified by Inspector Somchai • 2h ago</p>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-black px-2 py-1 bg-emerald-50 text-emerald-600 rounded-lg">VERIFIED</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="col-span-2 lg:col-span-1 bg-slate-900 p-6 rounded-3xl text-white shadow-xl">
                <h3 className="text-sm font-bold text-slate-400 mb-4 uppercase">System Alerts</h3>
                <div className="space-y-4">
                  <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-start gap-3">
                    <AlertTriangle size={18} className="text-rose-500 shrink-0 mt-0.5"/>
                    <p className="text-xs leading-relaxed"><span className="font-bold block text-rose-400">Low Stock: O3 Segment</span>Remaining only 5 units. Below threshold (10).</p>
                  </div>
                  <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-start gap-3">
                    <Droplet size={18} className="text-amber-500 shrink-0 mt-0.5"/>
                    <p className="text-xs leading-relaxed"><span className="font-bold block text-amber-400">High Usage: Foam</span>Ring R-1244 consumed 15% above avg.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'assembly' && (
            <div className="max-w-3xl mx-auto space-y-6">
              <div className="bg-white p-6 sm:p-8 rounded-3xl border shadow-sm">
                <div className="flex items-center justify-between mb-8 pb-4 border-b">
                  <div>
                    <h3 className="text-xl font-black text-slate-800">{t.ringAssembly}</h3>
                    <p className="text-xs text-slate-500 mt-1">บันทึกข้อมูลการประกอบเซกเมนต์ประจำตำแหน่ง</p>
                  </div>
                  <div className="bg-blue-50 text-blue-600 p-3 rounded-2xl"><Layers size={24}/></div>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-xs font-black text-slate-400 uppercase mb-2 ml-1">{t.ringNo}</label>
                    <input 
                      type="text"
                      placeholder="e.g. R-1246"
                      value={assemblyForm.ringNo}
                      onChange={e => setAssemblyForm({...assemblyForm, ringNo: e.target.value})}
                      className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-blue-500 focus:bg-white outline-none transition-all text-lg font-mono font-bold"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {Object.keys(assemblyForm.segments).map(seg => (
                      <div key={seg} className="relative group">
                        <label className="block text-[10px] font-black text-slate-400 uppercase mb-1.5 ml-1">{seg} SERIAL NO.</label>
                        <input 
                          type="text"
                          placeholder={t.serialPlaceholder}
                          value={assemblyForm.segments[seg]}
                          onChange={e => setAssemblyForm({
                            ...assemblyForm,
                            segments: {...assemblyForm.segments, [seg]: e.target.value}
                          })}
                          className="w-full p-4 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-mono"
                        />
                      </div>
                    ))}
                  </div>

                  <button 
                    onClick={saveRecord}
                    className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-blue-500/30 hover:bg-blue-700 active:scale-[0.98] transition-all flex items-center justify-center gap-3 mt-4"
                  >
                    <Save size={20}/>
                    {t.save}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'stock' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {stock.map(item => (
                  <div key={item.id || item.type} className={`p-6 bg-white rounded-3xl border shadow-sm flex items-center justify-between group hover:border-blue-200 transition-all ${item.qty <= (item.min || 10) ? 'bg-rose-50/30 border-rose-100' : ''}`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl shadow-sm border ${item.qty <= (item.min || 10) ? 'bg-rose-500 text-white' : 'bg-slate-900 text-white'}`}>
                        {item.type}
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Availability</p>
                        <p className="text-2xl font-black text-slate-800">{item.qty} <span className="text-xs font-normal opacity-40">pcs</span></p>
                      </div>
                    </div>
                    <div className="text-right">
                       <p className="text-[10px] font-black text-slate-400 uppercase">Status</p>
                       <span className={`text-[10px] font-bold px-2 py-1 rounded-lg ${item.qty <= (item.min || 10) ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'}`}>
                        {item.qty <= (item.min || 10) ? 'CRITICAL' : 'STABLE'}
                       </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <nav className="fixed bottom-0 left-0 w-full bg-white border-t p-2 flex items-center justify-around lg:hidden z-50 pb-safe">
        {[
          { id: 'dashboard', icon: <BarChart3 size={20}/>, label: t.dashboard },
          { id: 'stock', icon: <Package size={20}/>, label: t.segmentStock },
          { id: 'assembly', icon: <Layers size={20}/>, label: t.ringAssembly },
          { id: 'consumable', icon: <Droplet size={20}/>, label: t.consumable },
        ].map(item => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center gap-1 p-2 min-w-[64px] rounded-xl transition-all ${activeTab === item.id ? 'text-blue-600 bg-blue-50' : 'text-slate-400'}`}
          >
            {item.icon}
            <span className="text-[10px] font-bold">{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default App;