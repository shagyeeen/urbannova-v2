'use client';

import { useState } from 'react';
import { useAssetStore } from '@/store/response/useAssetStore';
import StatCard from '@/components/response/dashboard/StatCard';
import PriorityPanel from '@/components/response/dashboard/PriorityPanel';
import ChennaiHeatmap from '@/components/response/dashboard/Heatmap';
import AssetGrid from '@/components/response/dashboard/AssetGrid';
import NotificationPanel from '@/components/response/dashboard/NotificationPanel';
import {
  Waves,
  TrafficCone,
  Lightbulb,
  Droplet,
  Zap,
  Shield,
  BarChart3,
  Sparkles,
  Search,
  Bell,
  LayoutDashboard,
  Construction as BridgeIcon,
  Route,
  Activity,
  ShieldCheck,
  MapPin,
  ChevronDown,
  Camera
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CCTV_VIDEOS = [
  'https://assets.mixkit.co/videos/preview/mixkit-urban-traffic-in-the-city-at-night-4221-large.mp4',
  'https://assets.mixkit.co/videos/preview/mixkit-top-view-of-cars-on-a-highway-3437-large.mp4',
  'https://assets.mixkit.co/videos/preview/mixkit-night-city-traffic-in-a-busy-avenue-4223-large.mp4',
  'https://assets.mixkit.co/videos/preview/mixkit-cars-crossing-an-avenue-in-a-city-4222-large.mp4'
];

type TabType = 'OVERVIEW' | 'Bridge' | 'Road' | 'Drainage' | 'Pipeline' | 'Street Light' | 'Traffic Light';

export default function Dashboard() {
  const { assets, recalculatePriority } = useAssetStore();
  const [activeTab, setActiveTab] = useState<TabType>('OVERVIEW');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('All Districts');
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const tabs: { type: TabType; label: string; icon: any }[] = [
    { type: 'OVERVIEW', label: 'Overview', icon: LayoutDashboard },
    { type: 'Bridge', label: 'Bridges', icon: BridgeIcon },
    { type: 'Road', label: 'Roadways', icon: Route },
    { type: 'Drainage', label: 'Drainage', icon: Waves },
    { type: 'Pipeline', label: 'Pipelines', icon: Droplet },
    { type: 'Street Light', label: 'Lighting', icon: Lightbulb },
    { type: 'Traffic Light', label: 'Traffic Hubs', icon: Zap },
  ];

  const districtFilteredAssets = selectedDistrict === 'All Districts'
    ? assets
    : assets.filter(a => a.district_name === selectedDistrict);

  const getAssetCount = (type: string) => districtFilteredAssets.filter(a => a.asset_type === type).length;

  const filteredAssets = districtFilteredAssets.filter(a =>
    a.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.asset_id?.toString().includes(searchTerm) ||
    a.asset_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.status?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const criticalCount = districtFilteredAssets.filter(a => a.priority_score > 85).length;

  return (
    <div className="space-y-8 pb-32 text-slate-800">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shadow-[0_0_10px_rgba(245,158,11,0.3)]" />
            <span className="text-xs font-mono text-slate-500 uppercase tracking-widest">Global Status: YELLOW STANDBY</span>
          </div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight uppercase">
            ASSETS <span className="text-slate-850 text-glow">MANAGER</span>
          </h2>
          <p className="text-slate-500 font-mono text-[10px] mt-2 tracking-wider">
            SYSTEM-WIDE SCAN COMPLETE | DATA SYNC STATUS: CSV-NATIVE ({assets.length} ASSETS)
          </p>
        </motion.div>

        <div className="flex gap-4 items-center">
          <div className="glass-card flex items-center px-4 py-2 rounded-full border-slate-200 group relative pr-8 bg-white shadow-sm">
            <MapPin className="w-4 h-4 text-slate-650 mr-2 shrink-0" />
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="bg-transparent border-none focus:ring-0 text-xs font-mono text-slate-800 cursor-pointer appearance-none outline-none pr-2 py-0"
              style={{ background: 'none' }}
            >
              <option value="All Districts" className="bg-white text-slate-800">All Districts</option>
              {Array.from(new Set(assets.map(a => a.district_name).filter(Boolean))).sort().map(dist => (
                <option key={dist} value={dist} className="bg-white text-slate-800">{dist}</option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-650 absolute right-3 pointer-events-none" />
          </div>

          <div className="glass-card flex items-center px-4 py-2 rounded-full border-slate-200 group bg-white shadow-sm">
            <Search className="w-4 h-4 text-slate-650 group-focus-within:text-slate-900 transition-all" />
            <input
              type="text"
              placeholder="Query Assets..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent border-none focus:ring-0 text-xs w-32 placeholder:text-slate-400 font-mono text-slate-800 ml-2"
            />
          </div>
          <div className="relative">
            <div
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              className="w-10 h-10 rounded-full glass-card flex items-center justify-center border-slate-200 relative cursor-pointer hover:bg-slate-50 transition-all shadow-sm bg-white"
            >
              <Bell className="w-5 h-5 text-slate-700" />
              {criticalCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-red-500 rounded-full border-2 border-white flex items-center justify-center text-[9px] font-black text-white px-1 shadow-[0_0_10px_#ef4444] animate-pulse">
                  {criticalCount}
                </span>
              )}
            </div>
            <NotificationPanel
              isOpen={isNotificationsOpen}
              onClose={() => setIsNotificationsOpen(false)}
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-4 no-scrollbar">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.type;
          const count = getAssetCount(tab.type);
          return (
            <button
              key={tab.type}
              onClick={() => setActiveTab(tab.type)}
              className={`flex items-center gap-3 px-6 py-2.5 rounded-full whitespace-nowrap transition-all duration-300 relative ${isActive ? 'text-white' : 'text-slate-500 hover:text-slate-800'
                }`}
            >
              <tab.icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
              <span className="text-xs font-bold uppercase tracking-widest">{tab.label}</span>
              {tab.type !== 'OVERVIEW' && count > 0 && (
                <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  {count}
                </span>
              )}
              {isActive && (
                <motion.div
                  layoutId="active-tab"
                  className="absolute inset-0 bg-slate-900 border border-slate-950 rounded-full -z-10 shadow-[0_4px_12px_rgba(15,23,42,0.1)]"
                />
              )}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'OVERVIEW' ? (
          <motion.div
            key="overview"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="w-full"
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left side: Strategic overview message */}
              <div className="lg:col-span-1 flex flex-col justify-center p-8 glass-card rounded-3xl border border-slate-200 bg-white relative overflow-hidden shadow-sm">
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-850 mb-6 animate-pulse">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-950 mb-3 uppercase tracking-tight">Surveillance Center</h3>
                <p className="text-slate-550 text-xs font-mono uppercase tracking-wider leading-relaxed">
                  INTEGRATED MONITORING ENGAGED. LIVE SURVEILLANCE OF CRITICAL AND WARNING ZONES IN {selectedDistrict.toUpperCase()}. SELECT SECTORS ABOVE FOR TELEMETRY OR CLICK AN OVERLAY EVENT.
                </p>
              </div>
              
              {/* Right side: Live CCTV Feeds Grid (Active Uplinks) */}
              <div className="lg:col-span-2 glass-card p-6 border border-slate-200 bg-white rounded-3xl shadow-sm">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                    <Camera className="w-4 h-4 text-slate-700 animate-pulse" />
                    Active Priority CCTV Surveillance Uplinks
                  </h4>
                  <span className="text-[9px] font-bold text-slate-650 animate-pulse">LIVE FEED CENTRAL</span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {(() => {
                    const feedAssets = districtFilteredAssets.filter(a => a.status !== 'Healthy').slice(0, 6);
                    if (feedAssets.length === 0) {
                      return (
                        <div className="col-span-3 py-12 flex flex-col items-center justify-center text-slate-400 italic text-xs border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                          <span>No warning or critical anomalies active</span>
                          <span className="text-[9px] font-mono tracking-widest mt-1 text-slate-500">SURVEILLANCE GATES SECURED</span>
                        </div>
                      );
                    }
                    return feedAssets.map((asset, i) => {
                      const videoUrl = CCTV_VIDEOS[i % CCTV_VIDEOS.length];
                      const color = asset.status === 'Critical' ? '#EF4444' : '#F59E0B';
                      return (
                        <div key={asset.asset_id} className="group relative aspect-video rounded-2xl overflow-hidden border border-slate-100 hover:border-slate-350 transition-all bg-black shadow-lg">
                          <video
                            src={videoUrl}
                            autoPlay
                            loop
                            muted
                            playsInline
                            className="w-full h-full object-cover grayscale opacity-50 group-hover:grayscale-0 group-hover:opacity-100 transition-all"
                          />
                          <div className="absolute inset-x-0 bottom-0 p-2 bg-black/60 backdrop-blur-md">
                            <p className="text-[9px] font-bold text-white truncate uppercase tracking-tighter">{asset.name}</p>
                            <p className="text-[7px] text-gray-400 font-mono uppercase mt-0.5 truncate">{asset.location}</p>
                          </div>
                          <div 
                            className="absolute top-2 right-2 w-2 h-2 rounded-full shadow-[0_0_5px_currentColor] animate-pulse"
                            style={{ color, backgroundColor: color }}
                          />
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-slate-900 flex items-center gap-3 lowercase">
                  <Activity className="w-5 h-5 text-slate-700" />
                  {activeTab} stats
                </h3>
                <p className="text-[10px] text-slate-500 font-mono tracking-widest mt-1">REAL-TIME TELEMETRY STREAM | ACTIVE RESPONSE STATUS</p>
              </div>
              <div className="flex gap-3">
                <div className="px-4 py-2 bg-green-50 border border-green-200 rounded-xl text-[10px] font-mono font-bold text-green-700">STATUS: OPTIMAL</div>
              </div>
            </div>
            <AssetGrid assets={filteredAssets} type={activeTab} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
