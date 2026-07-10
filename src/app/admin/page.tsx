'use client';

import { useState } from 'react';
import { useAssetStore } from '@/store/admin/useAssetStore';
import StatCard from '@/components/admin/dashboard/StatCard';
import PriorityPanel from '@/components/admin/dashboard/PriorityPanel';
import ChennaiHeatmap from '@/components/admin/dashboard/Heatmap';
import AssetGrid from '@/components/admin/dashboard/AssetGrid';
import NotificationPanel from '@/components/admin/dashboard/NotificationPanel';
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
    <div className="space-y-10 pb-36 px-2 text-slate-800">
      {/* Top Banner Actions / Stats Title */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-end gap-6 mb-12">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 mb-2.5">
            <div className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse shadow-[0_0_10px_rgba(245,158,11,0.3)]" />
            <span className="text-[10px] font-mono text-slate-500 font-bold uppercase tracking-[0.25em]">City-Wide Node Standby</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight uppercase font-outfit">
            Assets <span className="text-slate-800 text-glow">Manager</span>
          </h2>
          <p className="text-slate-500 font-mono text-[9px] mt-2.5 tracking-[0.15em] uppercase">
            Data Sync Status: CSV-Native Integrated ({assets.length} Active City Assets)
          </p>
        </motion.div>

        {/* Global Controls */}
        <div className="flex flex-wrap gap-3.5 items-center w-full xl:w-auto">
          {/* District Selector */}
          <div className="glass-card flex items-center px-4 py-2.5 rounded-2xl border-slate-200 group relative pr-9 bg-white shadow-sm">
            <MapPin className="w-3.5 h-3.5 text-slate-650 mr-2 shrink-0 animate-pulse" />
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="bg-transparent border-none focus:ring-0 text-[10px] font-mono text-slate-800 cursor-pointer appearance-none outline-none pr-1.5 py-0 uppercase font-bold tracking-wider"
              style={{ background: 'none' }}
            >
              <option value="All Districts" className="bg-white text-slate-800 font-mono">All Districts</option>
              {Array.from(new Set(assets.map(a => a.district_name).filter(Boolean))).sort().map(dist => (
                <option key={dist} value={dist} className="bg-white text-slate-800 font-mono">{dist}</option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-600 absolute right-3 pointer-events-none" />
          </div>

          {/* Search Query Input */}
          <div className="glass-card flex items-center px-4 py-2.5 rounded-2xl border-slate-200 bg-white focus-within:border-slate-400 transition-all flex-1 min-w-[200px] sm:flex-initial shadow-sm">
            <Search className="w-3.5 h-3.5 text-slate-650 focus-within:text-slate-900 transition-all" />
            <input
              type="text"
              placeholder="Query Assets..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent border-none focus:ring-0 text-[10px] w-full sm:w-40 placeholder:text-slate-400 font-mono text-slate-800 ml-2 outline-none font-bold"
            />
          </div>

          {/* Alert Bell */}
          <div className="relative">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              className="w-10.5 h-10.5 rounded-2xl glass-card flex items-center justify-center border-slate-200 bg-white relative cursor-pointer hover:bg-slate-50 hover:border-slate-350 transition-all shadow-md"
            >
              <Bell className="w-4 h-4 text-slate-700" />
              {criticalCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] bg-red-500 rounded-full border-2 border-white flex items-center justify-center text-[8px] font-black text-white px-1 shadow-[0_0_12px_#ef4444] animate-pulse">
                  {criticalCount}
                </span>
              )}
            </motion.div>
            <NotificationPanel
              isOpen={isNotificationsOpen}
              onClose={() => setIsNotificationsOpen(false)}
            />
          </div>
        </div>
      </div>

      {/* Tabs list with premium styling */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-4 no-scrollbar">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.type;
          const count = getAssetCount(tab.type);
          return (
            <button
              key={tab.type}
              onClick={() => setActiveTab(tab.type)}
              className={`flex items-center gap-2.5 px-5.5 py-3 rounded-full whitespace-nowrap transition-all duration-300 relative font-outfit ${
                isActive ? 'text-white' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <tab.icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
              <span className="text-[10px] font-black uppercase tracking-widest font-mono">{tab.label}</span>
              {tab.type !== 'OVERVIEW' && count > 0 && (
                <span className={`text-[8px] font-bold font-mono px-1.5 py-0.5 rounded-md ${
                  isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                }`}>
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

      {/* Tabs Dynamic Content Panel */}
      <AnimatePresence mode="wait">
        {activeTab === 'OVERVIEW' ? (
          <motion.div
            key="overview"
            initial={{ opacity: 0, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.99 }}
            transition={{ duration: 0.4 }}
            className="w-full"
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left side: Strategic HUD */}
              <div className="lg:col-span-1 flex flex-col justify-center p-8 glass-card rounded-[2rem] border border-slate-200 bg-white relative overflow-hidden shadow-sm">
                <div className="absolute inset-0 scanline opacity-5 pointer-events-none" />
                <div className="w-11 h-11 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-800 mb-5 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
                  <ShieldCheck className="w-5 h-5 animate-pulse" />
                </div>
                <h3 className="text-lg font-bold text-slate-950 mb-2 uppercase tracking-wide font-outfit">Surveillance Deck</h3>
                <p className="text-slate-500 text-[10px] font-mono uppercase tracking-widest leading-relaxed">
                  Active municipal scanning protocols engaged. Monitoring warning parameters across {selectedDistrict.toUpperCase()}. Choose active filters above to display detailed coordinate telemetry.
                </p>
              </div>
              
              {/* Right side: Live CCTV feeds with premium overlays */}
              <div className="lg:col-span-2 glass-card p-6.5 border-slate-200 bg-white rounded-[2rem] shadow-sm">
                <div className="flex justify-between items-center mb-5">
                  <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em] font-mono flex items-center gap-2">
                    <Camera className="w-3.5 h-3.5 text-slate-700 animate-pulse" />
                    LIVE SURVEILLANCE FEED STREAM
                  </h4>
                  <span className="text-[8px] font-black text-slate-650 animate-pulse font-mono tracking-widest">NETWORK LINK OK</span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {(() => {
                    const feedAssets = districtFilteredAssets.filter(a => a.status !== 'Healthy').slice(0, 6);
                    if (feedAssets.length === 0) {
                      return (
                        <div className="col-span-3 py-16 flex flex-col items-center justify-center text-slate-400 text-[10px] font-mono border border-dashed border-slate-200 bg-slate-50/50 rounded-[2rem]">
                          <span>No anomalous behaviors active in selected zones</span>
                          <span className="text-[8px] font-bold tracking-widest mt-1 text-green-600 uppercase">ALL REGIONS OPTIMAL</span>
                        </div>
                      );
                    }
                    return feedAssets.map((asset, i) => {
                      const videoUrl = CCTV_VIDEOS[i % CCTV_VIDEOS.length];
                      const isCritical = asset.status === 'Critical';
                      const badgeBg = isCritical ? 'bg-red-500/10 border-red-500/25 text-red-400' : 'bg-amber-500/10 border-amber-500/25 text-amber-500';
                      const glowColor = isCritical ? 'rgba(239, 68, 68, 0.25)' : 'rgba(245, 158, 11, 0.25)';
                      
                      return (
                        <div 
                          key={asset.asset_id} 
                          className="group relative aspect-video rounded-2xl overflow-hidden border border-slate-100 hover:border-slate-300 transition-all bg-black shadow-lg"
                        >
                          <video
                            src={videoUrl}
                            autoPlay
                            loop
                            muted
                            playsInline
                            className="w-full h-full object-cover grayscale opacity-[0.38] group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-500"
                          />
                          <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 via-black/50 to-transparent">
                            <p className="text-[10px] font-bold text-white truncate uppercase tracking-tighter">{asset.name}</p>
                            <p className="text-[7.5px] text-white/40 font-mono uppercase mt-0.5 truncate">{asset.location}</p>
                          </div>
                          
                          {/* Pulsing Status Dot */}
                          <div className="absolute top-2 right-2 flex items-center gap-1.5 px-2 py-0.5 rounded-full border bg-[#05030a]/80 backdrop-blur-md text-[7px] font-bold font-mono tracking-wider border-white/10 uppercase">
                            <span 
                              className="w-1.5 h-1.5 rounded-full animate-pulse shrink-0" 
                              style={{ backgroundColor: isCritical ? '#ef4444' : '#f59e0b', boxShadow: `0 0 8px ${glowColor}` }}
                            />
                            <span className={isCritical ? 'text-red-400' : 'text-amber-500'}>{asset.status}</span>
                          </div>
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
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.3 }}
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-black text-slate-900 uppercase tracking-wider flex items-center gap-2 font-outfit">
                  <Activity className="w-4 h-4 text-slate-700" />
                  {activeTab} telemetry
                </h3>
                <p className="text-[8px] text-slate-500 font-mono tracking-widest mt-1 uppercase">ACTIVE TELEMETRY STREAM | DATABASE LINK ONLINE</p>
              </div>
              <div className="flex gap-3">
                <div className="px-3.5 py-1.5 bg-green-50 border border-green-200 rounded-xl text-[9px] font-mono font-bold text-green-700">STATUS: NOMINAL</div>
              </div>
            </div>
            <AssetGrid assets={filteredAssets} type={activeTab} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
