'use client';

import { useEffect, useState, useRef } from 'react';
import { useAssetStore } from '@/store/admin/useAssetStore';
import { MapPin, ChevronDown } from 'lucide-react';

declare global {
  interface Window {
    L: any;
  }
}

// Center coordinates for all districts in Tamil Nadu
const DISTRICT_CENTERS: Record<string, { lat: number; lng: number; zoom: number }> = {
  'All Districts': { lat: 11.5000, lng: 78.5000, zoom: 7 }, // Tamil Nadu center
  'Chennai': { lat: 13.0827, lng: 80.2707, zoom: 11 },
  'Coimbatore': { lat: 11.0168, lng: 76.9558, zoom: 11 },
  'Madurai': { lat: 9.9252, lng: 78.1198, zoom: 11 },
  'Erode': { lat: 11.3410, lng: 77.7172, zoom: 11 },
  'Namakkal': { lat: 11.2189, lng: 78.1672, zoom: 11 }
};

// High-fidelity real geocoding coordinate overrides for exact landmark landing
const getAccurateCoordinates = (name: string, location: string, district: string, fallbackLat: number, fallbackLng: number) => {
  const n = (name + ' ' + location).toLowerCase();
  
  if (district === 'Chennai') {
    if (n.includes('kathipara')) return { lat: 13.0117, lng: 80.2207 };
    if (n.includes('anna salai')) return { lat: 13.0405, lng: 80.2505 };
    if (n.includes('velachery')) return { lat: 12.9790, lng: 80.2190 };
    if (n.includes('t-nagar') || n.includes('tnagar')) return { lat: 13.0418, lng: 80.2341 };
    if (n.includes('guindy')) return { lat: 13.0067, lng: 80.2206 };
    if (n.includes('nungambakkam')) return { lat: 13.0569, lng: 80.2425 };
    if (n.includes('adyar')) return { lat: 13.0063, lng: 80.2574 };
    if (n.includes('omr')) return { lat: 12.9279, lng: 80.2309 };
  }
  if (district === 'Coimbatore') {
    if (n.includes('gandhipuram')) return { lat: 11.0175, lng: 76.9678 };
    if (n.includes('avinashi')) return { lat: 11.0201, lng: 76.9880 };
    if (n.includes('rs puram')) return { lat: 11.0115, lng: 76.9456 };
    if (n.includes('ukkadam')) return { lat: 10.9870, lng: 76.9620 };
    if (n.includes('race course')) return { lat: 10.9995, lng: 76.9740 };
    if (n.includes('peelamedu')) return { lat: 11.0290, lng: 77.0260 };
  }
  if (district === 'Madurai') {
    if (n.includes('mattuthavani')) return { lat: 9.9522, lng: 78.1553 };
    if (n.includes('goripalayam')) return { lat: 9.9325, lng: 78.1310 };
    if (n.includes('teppakulam')) return { lat: 9.9170, lng: 78.1520 };
    if (n.includes('arapalayam')) return { lat: 9.9360, lng: 78.1060 };
    if (n.includes('anna nagar')) return { lat: 9.9230, lng: 78.1430 };
  }
  if (district === 'Erode') {
    if (n.includes('brough')) return { lat: 11.3435, lng: 77.7230 };
    if (n.includes('perundurai')) return { lat: 11.3465, lng: 77.7085 };
    if (n.includes('junction') || n.includes('station')) return { lat: 11.3280, lng: 77.7170 };
    if (n.includes('nethaji')) return { lat: 11.3480, lng: 77.7240 };
    if (n.includes('thindal')) return { lat: 11.3320, lng: 77.6830 };
    if (n.includes('solar')) return { lat: 11.2980, lng: 77.7480 };
    if (n.includes('chithode')) return { lat: 11.4010, lng: 77.6740 };
    if (n.includes('bhavani')) return { lat: 11.4420, lng: 77.6840 };
    if (n.includes('pallipalayam')) return { lat: 11.3490, lng: 77.7340 };
  }
  if (district === 'Namakkal') {
    if (n.includes('fort')) return { lat: 11.2220, lng: 78.1630 };
    if (n.includes('tiruchengode')) return { lat: 11.2210, lng: 78.1540 };
    if (n.includes('collectorate')) return { lat: 11.2185, lng: 78.1670 };
    if (n.includes('mohanur')) return { lat: 11.2010, lng: 78.1640 };
    if (n.includes('rasipuram')) return { lat: 11.4130, lng: 78.1680 };
    if (n.includes('velur')) return { lat: 11.1090, lng: 78.0120 };
  }

  return { lat: fallbackLat, lng: fallbackLng };
};

export default function ChennaiHeatmap() {
  const { assets } = useAssetStore();
  const [selectedDistrict, setSelectedDistrict] = useState<string>('All Districts');
  const [mapReady, setMapReady] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersLayerRef = useRef<any>(null);

  // Close custom dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Dynamically load Leaflet CDN assets
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (window.L) {
      setMapReady(true);
      return;
    }

    // Load Leaflet CSS
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    link.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
    link.crossOrigin = '';
    document.head.appendChild(link);

    // Load Leaflet JS
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
    script.crossOrigin = '';
    script.onload = () => {
      setMapReady(true);
    };
    document.body.appendChild(script);
  }, []);

  // Initialize Leaflet Map Instance
  useEffect(() => {
    if (!mapReady || !mapContainerRef.current || typeof window === 'undefined' || !window.L) return;

    const L = window.L;

    // Destroy existing map instance to prevent duplicates on hot-reloading
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    // Create Map
    const initialConfig = DISTRICT_CENTERS[selectedDistrict] || DISTRICT_CENTERS['All Districts'];
    const map = L.map(mapContainerRef.current, {
      center: [initialConfig.lat, initialConfig.lng],
      zoom: initialConfig.zoom,
      zoomControl: false, // Customized Zoom overlay below
      attributionControl: false
    });

    mapInstanceRef.current = map;

    // Load Premium satellite tiles (Esri World Imagery)
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19
    }).addTo(map);

    // Create a layer group to easily manage markers
    const markersLayer = L.layerGroup().addTo(map);
    markersLayerRef.current = markersLayer;

    // Load Zoom Control
    L.control.zoom({
      position: 'bottomright'
    }).addTo(map);

  }, [mapReady]);

  // Handle District Centering and Plotting Markers
  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current || typeof window === 'undefined' || !window.L) return;

    const L = window.L;
    const map = mapInstanceRef.current;
    const markersLayer = markersLayerRef.current;

    // Clear old markers
    markersLayer.clearLayers();

    // Determine district config
    let lat = 11.5000;
    let lng = 78.5000;
    let zoom = 7;

    // Filter assets
    const filteredAssets = selectedDistrict === 'All Districts'
      ? assets
      : assets.filter(a => a.district_name === selectedDistrict);

    if (selectedDistrict !== 'All Districts' && filteredAssets.length > 0) {
      const validAssets = filteredAssets.filter(a => a.lat && a.lng);
      if (validAssets.length > 0) {
        const sumLat = validAssets.reduce((sum, a) => sum + (a.lat || 0), 0);
        const sumLng = validAssets.reduce((sum, a) => sum + (a.lng || 0), 0);
        lat = sumLat / validAssets.length;
        lng = sumLng / validAssets.length;
        zoom = 11;
      }
    } else if (DISTRICT_CENTERS[selectedDistrict]) {
      lat = DISTRICT_CENTERS[selectedDistrict].lat;
      lng = DISTRICT_CENTERS[selectedDistrict].lng;
      zoom = DISTRICT_CENTERS[selectedDistrict].zoom;
    }

    map.setView([lat, lng], zoom, { animate: true, duration: 1.5 });

    // Plot Markers
    filteredAssets.forEach(asset => {
      if (!asset.lat || !asset.lng) return;

      const exact = getAccurateCoordinates(
        asset.name,
        asset.location,
        asset.district_name || 'Chennai',
        asset.lat,
        asset.lng
      );

      const isCritical = asset.status?.toLowerCase() === 'critical';
      const isWarning = asset.status?.toLowerCase() === 'warning';
      
      const color = isCritical ? '#EF4444' : isWarning ? '#F59E0B' : '#10B981';

      // Premium Pulse Circle Marker
      const pulseMarker = L.circleMarker([exact.lat, exact.lng], {
        radius: isCritical ? 9 : 7,
        fillColor: color,
        fillOpacity: 0.8,
        color: '#ffffff',
        weight: 1.5
      });

      // Bind permanent tooltip with asset name under the marker
      pulseMarker.bindTooltip(asset.name.split(' ').slice(0, 3).join(' '), {
        permanent: true,
        direction: 'bottom',
        className: 'custom-leaflet-tooltip',
        offset: [0, 8]
      });

      // Create glowing HTML popup details
      const popupContent = `
        <div style="font-family: monospace; background: #ffffff; color: #0f172a; padding: 12px; border-radius: 8px; border: 1px solid ${color}40; min-width: 200px; box-shadow: 0 10px 30px rgba(15,23,42,0.1);">
          <div style="font-size: 8px; color: #a855f7; margin-bottom: 2px; font-weight: bold; letter-spacing: 1px;">UNIT ID: ${asset.asset_id}</div>
          <div style="font-size: 12px; font-weight: bold; margin-bottom: 6px; text-transform: uppercase; color: #0f172a;">${asset.name}</div>
          <div style="font-size: 9px; color: #475569; margin-bottom: 8px;">📍 ${asset.location || 'Municipal Stretch'}</div>
          
          <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid rgba(0,0,0,0.05); padding-top: 8px; margin-top: 8px;">
            <span style="font-size: 8px; color: #475569;">HEALTH</span>
            <span style="font-size: 10px; font-weight: bold; color: ${color};">${asset.progress}%</span>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 4px;">
            <span style="font-size: 8px; color: #475569;">STATUS</span>
            <span style="font-size: 8px; font-weight: bold; padding: 2px 6px; border-radius: 4px; background: ${color}10; color: ${color}; text-transform: uppercase; border: 1px solid ${color}30;">${asset.status}</span>
          </div>

          <a href="/admin/admin?id=${asset.asset_id}" style="display: block; text-align: center; background: ${color}15; color: ${color}; border: 1px solid ${color}; padding: 6px; border-radius: 4px; font-size: 8px; text-decoration: none; margin-top: 12px; font-weight: bold; text-transform: uppercase; transition: all 0.2s;">
            🔧 Open Override
          </a>
        </div>
      `;

      pulseMarker.bindPopup(popupContent, {
        closeButton: false,
        className: 'custom-leaflet-popup'
      });

      markersLayer.addLayer(pulseMarker);
    });

  }, [selectedDistrict, assets, mapReady]);

  return (
    <div className="glass-card rounded-3xl p-6 h-full min-h-[600px] flex flex-col relative overflow-hidden border border-slate-200 bg-white text-slate-800 shadow-sm group">
      {/* Header controls inside map overlay */}
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 z-20">
        <div>
          <h3 className="text-xl font-black text-slate-900 flex items-center gap-2 font-outfit uppercase">
            📡 Strategic City Satellite Heatmap
          </h3>
          <p className="text-[10px] text-slate-500 font-mono tracking-widest mt-1 uppercase italic">
            Live Geo-Spatial Telemetry & Asset Placement
          </p>
        </div>

        {/* Custom District Filter Dropdown */}
        <div className="relative shrink-0 z-30" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center px-4 py-2 rounded-full border border-slate-300 bg-white hover:border-slate-400 hover:bg-slate-50 shadow-sm transition-all duration-200 cursor-pointer text-xs font-mono text-slate-900 uppercase font-bold tracking-wider"
          >
            <MapPin className="w-4 h-4 text-slate-650 mr-2 shrink-0" />
            <span>{selectedDistrict}</span>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-700 ml-2 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
          </button>
          {dropdownOpen && (
            <div className="absolute top-full right-0 mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-xl z-50 py-1">
              {Object.keys(DISTRICT_CENTERS).map((district) => (
                <button
                  key={district}
                  onClick={() => {
                    setSelectedDistrict(district);
                    setDropdownOpen(false);
                  }}
                  className="block w-full text-left px-4 py-2 text-xs font-mono text-slate-700 hover:bg-slate-50 uppercase"
                >
                  {district}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 relative rounded-2xl border border-slate-200 overflow-hidden z-10 min-h-[480px]">
        {!mapReady && (
          <div className="absolute inset-0 bg-slate-50/95 flex flex-col items-center justify-center font-mono text-xs text-slate-900 z-50 rounded-2xl border border-slate-200">
            <div className="w-8 h-8 rounded-full border-2 border-t-slate-800 border-r-transparent border-b-transparent border-l-transparent animate-spin mb-4" />
            SYNCHRONIZING SATELLITE UP-LINK...
          </div>
        )}
        <div ref={mapContainerRef} className="w-full h-full" style={{ background: '#f8fafc' }} />

        {/* Legend (Fixed in corner) */}
        <div className="absolute top-4 left-4 space-y-3 p-4 rounded-xl border border-slate-300 bg-white z-[1000] pointer-events-none shadow-md">
          <p className="text-[9px] font-mono text-slate-500 uppercase tracking-widest mb-1 font-bold">Status Legend</p>
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-sm" />
            <span className="text-[10px] text-slate-900 font-mono uppercase tracking-tight font-bold">Critical</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-sm" />
            <span className="text-[10px] text-slate-900 font-mono uppercase tracking-tight font-bold">Warning</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-green-500 shadow-sm" />
            <span className="text-[10px] text-slate-900 font-mono uppercase tracking-tight font-bold">Healthy</span>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
          .custom-leaflet-popup .leaflet-popup-content-wrapper {
            background: transparent !important;
            box-shadow: none !important;
            padding: 0 !important;
          }
          .custom-leaflet-popup .leaflet-popup-tip {
            background: #ffffff !important;
            border: 1px solid rgba(15, 23, 42, 0.1) !important;
          }
          .custom-leaflet-tooltip {
            background: rgba(255, 255, 255, 0.95) !important;
            border: 1px solid rgba(15, 23, 42, 0.15) !important;
            color: #0f172a !important;
            font-family: monospace !important;
            font-size: 7px !important;
            font-weight: 800 !important;
            border-radius: 4px !important;
            padding: 1px 4px !important;
            box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08) !important;
            text-transform: uppercase !important;
            white-space: nowrap !important;
          }
        `
      }} />
    </div>
  );
}
