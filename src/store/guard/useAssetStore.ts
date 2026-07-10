import { create } from 'zustand';
import { Asset, AppState, AssetType, HealthStatus, DamageDetection, VisualAnalysis, DamageSeverity, City } from '../../types';

const ASSET_TYPES: AssetType[] = ['Road', 'Bridge', 'Drainage', 'Traffic Signal', 'Pipeline'];

const ISSUES_BY_TYPE: Record<AssetType, { issue: string; recommendations: string[] }[]> = {
    'Road': [
        { issue: 'Large pothole detected', recommendations: ['Immediate asphalt resurfacing', 'Temporary traffic diversion'] },
        { issue: 'Severe road segments cracks', recommendations: ['Structural layer reinforcement', 'Waterproofing sealant application'] },
        { issue: 'Damaged pavement blocks', recommendations: ['Pedestrian zone reconstruction', 'Tactile paving replacement'] },
        { issue: 'Surface flooding', recommendations: ['Drainage clearance', 'Anti-skid coating'] }
    ],
    'Bridge': [
        { issue: 'Structural bridge cracks', recommendations: ['Immediate structural integrity check', 'Load restriction implementation'] },
        { issue: 'Reinforcement corrosion', recommendations: ['Sandblasting and anti-corrosive coating', 'Member reinforcement'] },
        { issue: 'Expansion joint failure', recommendations: ['Joint replacement', 'Periodic mobility check'] }
    ],
    'Drainage': [
        { issue: 'Severe drainage blockage', recommendations: ['High-pressure jetting', 'Trash rack cleaning'] },
        { issue: 'Segmental collapse', recommendations: ['Trenchless repair', 'Bypass pumping'] },
        { issue: 'Silt accumulation', recommendations: ['Mechanical desilting', 'Visual Flow Audit'] }
    ],
    'Traffic Signal': [
        { issue: 'Signal lamp failure', recommendations: ['LED module replacement', 'Controller synchronization'] },
        { issue: 'Casing structural damage', recommendations: ['Pole alignment correction', 'Component replacement'] }
    ],
    'Pipeline': [
        { issue: 'High-pressure leakage', recommendations: ['Pipeline pressure inspection', 'Rapid clamp deployment'] },
        { issue: 'External rust buildup', recommendations: ['Fiberglass wrapping', 'Cathodic protection check'] }
    ]
};

const CCTV_VIDEOS = [
    'https://assets.mixkit.co/videos/preview/mixkit-urban-traffic-in-the-city-at-night-4221-large.mp4',
    'https://assets.mixkit.co/videos/preview/mixkit-top-view-of-cars-on-a-highway-3437-large.mp4',
    'https://assets.mixkit.co/videos/preview/mixkit-night-city-traffic-in-a-busy-avenue-4223-large.mp4',
    'https://assets.mixkit.co/videos/preview/mixkit-cars-crossing-an-avenue-in-a-city-4222-large.mp4'
];

const CHENNAI_ASSETS_DATA: any[] = []; // Data initialized from TiDB on sync

const COIMBATORE_ASSETS_DATA = [
    { name: 'Gandhipuram Bridge', type: 'Bridge', location: 'Gandhipuram' },
    { name: 'Avinashi Road Highway', type: 'Road', location: 'Peelamedu' },
    { name: 'Ukkadam Junction Drainage', type: 'Drainage', location: 'Ukkadam' },
    { name: 'RS Puram Smart Signal', type: 'Traffic Signal', location: 'RS Puram' },
    { name: 'Siruvani Main Intake Pipe', type: 'Pipeline', location: 'Alandurai' },
    { name: 'Race Course Roadway', type: 'Road', location: 'Race Course' },
    { name: 'North CBE Bypass Bridge', type: 'Bridge', location: 'North CBE' },
    { name: 'Saravanampatti Drainage Alpha', type: 'Drainage', location: 'Saravanampatti' },
    { name: 'Singanallur Grid Signal', type: 'Traffic Signal', location: 'Singanallur' },
    { name: 'Ganapathy Supply Pipeline', type: 'Pipeline', location: 'Ganapathy' }
];

const generateInitialAssets = (data: any[], city: 'Chennai' | 'Coimbatore') => {
    return data.map((item, i) => {
        const type = item.type as AssetType;
        let healthScore = 95 - (i % 5) * 5;
        let status: HealthStatus = 'Healthy';

        if (healthScore < 60) status = 'Critical';
        else if (healthScore < 85) status = 'Warning';

        const typeKey = (ISSUES_BY_TYPE[type] ? type : 'Road') as AssetType;
        const issues = ISSUES_BY_TYPE[typeKey];
        const randomIssue = issues[i % issues.length];

        const visualAnalysis: VisualAnalysis[] = [
            {
                id: `VIS-${city.toLowerCase()}-${i}-1`,
                timestamp: new Date().toISOString(),
                imageUrl: `https://images.unsplash.com/photo-${1500000000000 + i}?auto=format&fit=crop&q=80&w=800`,
                videoUrl: CCTV_VIDEOS[i % CCTV_VIDEOS.length],
                detectedIssue: status === 'Healthy' ? 'No major issues detected' : randomIssue.issue,
                severity: status === 'Critical' ? 'High' : status === 'Warning' ? 'Medium' : 'Low',
                confidence: 85 + (i % 15),
                recommendations: status === 'Healthy' ? ['Routine visual monitoring'] : randomIssue.recommendations
            }
        ];

        const detections: DamageDetection[] = [];
        if (status !== 'Healthy') {
            detections.push({
                id: `DET-${city.toLowerCase()}-${i}`,
                timestamp: new Date().toISOString(),
                assetId: `ASSET-${city === 'Chennai' ? 'CH' : 'CBE'}-${3000 + i}`,
                severity: status,
                description: `Visual AI detected ${randomIssue.issue.toLowerCase()} via CCTV feed.`,
                issue: randomIssue.issue,
                isResolved: false,
                progress: []
            });
        }

        // Seed resolved detections to represent completed historical authority actions
        if (i % 2 === 0) {
            detections.push({
                id: `DET-HIST-${city.toLowerCase()}-${i}`,
                timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
                assetId: `ASSET-${city === 'Chennai' ? 'CH' : 'CBE'}-${3000 + i}`,
                severity: i % 4 === 0 ? 'Critical' : 'Warning',
                description: `Visual AI flagged historical hazard. Maintenance dispatch completed.`,
                issue: type === 'Road' ? 'Surface flooding' : type === 'Pipeline' ? 'External rust buildup' : 'Structural bridge cracks',
                isResolved: true,
                resolvedAt: new Date(Date.now() - 86400000).toISOString(),
                actionTaken: 'Structural reinforcement and seal sync completed.',
                progress: [{ step: 'RESOLVED: Structural reinforcement sync completed.', timestamp: new Date(Date.now() - 86400000).toISOString() }]
            });
        }

        const center = city === 'Chennai' ? { lat: 13.0827, lng: 80.2707 } : { lat: 11.0168, lng: 76.9558 };
        const latOffset = ((i * 17) % 100) / 1000 - 0.05;
        const lngOffset = ((i * 23) % 100) / 1000 - 0.05;

        // Generate 7 days of history
        const history = Array.from({ length: 7 }).map((_, day) => {
            const date = new Date();
            date.setDate(date.getDate() - (6 - day));
            return {
                date: date.toISOString().split('T')[0],
                score: healthScore + (Math.random() * 10 - 5)
            };
        });

        return {
            id: `ASSET-${city === 'Chennai' ? 'CH' : 'CBE'}-${3000 + i}`,
            name: item.name,
            location: item.location,
            city,
            coordinates: {
                lat: center.lat + latOffset * (city === 'Chennai' ? 1.5 : 1.2),
                lng: center.lng + lngOffset * (city === 'Chennai' ? 1.8 : 1.4)
            },
            type,
            analysis: visualAnalysis,
            healthScore,
            status,
            lastInspection: new Date().toISOString().split('T')[0],
            trend: (i % 3 === 0 ? 'improving' : i % 3 === 1 ? 'declining' : 'stable') as 'improving' | 'declining' | 'stable',
            capacity: type === 'Road' ? 10000 : type === 'Bridge' ? 5000 : type === 'Pipeline' ? 8000 : 2000,
            currentUtilization: Math.floor(Math.random() * 5000),
            detections,
            history
        };
    });
};

const INITIAL_ASSETS: Asset[] = [
    ...generateInitialAssets(CHENNAI_ASSETS_DATA, 'Chennai'),
    ...generateInitialAssets(COIMBATORE_ASSETS_DATA, 'Coimbatore')
];

export const useAssetStore = create<AppState>((set, get) => ({
    assets: INITIAL_ASSETS,
    selectedCity: 'Chennai',
    overallHealth: 88,
    notifications: INITIAL_ASSETS.flatMap(a => a.detections).slice(0, 5),
    isLoading: false,

    setSelectedCity: (city) => set({ selectedCity: city }),
    getAssetById: (id: string) => get().assets.find(a => a.id === id),

    resolveIssue: (assetId, detectionId, action) => {
        set((state) => ({
            assets: state.assets.map(asset => {
                if (asset.id !== assetId) return asset;
                const updatedDetections = asset.detections.map(det => {
                    if (det.id !== detectionId) return det;
                    return {
                        ...det,
                        isResolved: true,
                        resolvedAt: new Date().toISOString(),
                        actionTaken: action,
                        progress: [...(det.progress || []), { step: `RESOLVED: ${action}`, timestamp: new Date().toISOString() }]
                    };
                });

                const hasPendingCritical = updatedDetections.some(d => d.severity === 'Critical' && !d.isResolved);
                const hasPendingWarning = updatedDetections.some(d => d.severity === 'Warning' && !d.isResolved);

                let newStatus: HealthStatus = 'Healthy';
                if (hasPendingCritical) newStatus = 'Critical';
                else if (hasPendingWarning) newStatus = 'Warning';

                return {
                    ...asset,
                    detections: updatedDetections,
                    status: newStatus,
                    healthScore: newStatus === 'Healthy' ? 95 : asset.healthScore
                };
            })
        }));
    },

    addProgressStep: (assetId, detectionId, step) => {
        set((state) => ({
            assets: state.assets.map(asset => {
                if (asset.id !== assetId) return asset;
                return {
                    ...asset,
                    detections: asset.detections.map(det => {
                        if (det.id !== detectionId) return det;
                        return {
                            ...det,
                            progress: [...(det.progress || []), { step, timestamp: new Date().toISOString() }]
                        };
                    })
                };
            })
        }));
    },

    syncChennaiData: async () => {
        set({ isLoading: true });
        try {
            const response = await fetch('/api/chennai-assets');
            if (!response.ok) throw new Error('Failed to fetch data from Supabase');
            const supabaseData = await response.json();

            if (supabaseData && Array.isArray(supabaseData) && supabaseData.length > 0) {
                const mappedAssets: Asset[] = supabaseData.map((item: any) => {
                    const healthScore = item.healthScore || item.health_score || 100;
                    const status = (item.status || 'Healthy') as HealthStatus;
                    const type = (item.type || 'Road') as AssetType;

                    // Generate necessary sub-objects for the Asset type
                    const visualAnalysis: VisualAnalysis[] = [{
                        id: `VIS-${item.id}-${Date.now()}`,
                        timestamp: new Date().toISOString(),
                        imageUrl: item.imageUrl || item.image_url || `https://images.unsplash.com/photo-${1500000000 + (item.id.length * 100)}?auto=format&fit=crop&q=80&w=800`,
                        detectedIssue: item.imageUrl || item.image_url ? 'Historical damage record detected.' : 'Current sector status clear.',
                        severity: (healthScore < 50 ? 'High' : healthScore < 80 ? 'Medium' : 'Low') as DamageSeverity,
                        confidence: 100,
                        recommendations: ['Routine inspection required']
                    }];

                    const detections: DamageDetection[] = status !== 'Healthy' ? [{
                        id: `DET-${item.id}`,
                        timestamp: new Date().toISOString(),
                        assetId: item.id,
                        severity: status,
                        description: `Data synchronized from central database: ${item.name} shows ${status.toLowerCase()} status.`,
                        issue: 'Structural Check Required',
                        isResolved: false,
                        progress: []
                    }] : [];

                    // DYNAMICALLY MAP CITY!
                    let city: City = 'Chennai';
                    if (item.districts && item.districts.name) {
                        city = item.districts.name as City;
                    } else if (item.district_name) {
                        city = item.district_name as City;
                    } else if (item.city) {
                        city = item.city as City;
                    }

                    return {
                        id: item.id,
                        name: item.name,
                        location: item.location,
                        city,
                        coordinates: { lat: item.lat, lng: item.lng },
                        type,
                        analysis: visualAnalysis,
                        healthScore,
                        status,
                        lastInspection: item.lastInspection || item.last_inspection || new Date().toISOString().split('T')[0],
                        trend: (item.trend || 'stable') as any,
                        detections,
                        history: Array.from({ length: 7 }).map((_, day) => {
                            const date = new Date();
                            date.setDate(date.getDate() - (6 - day));
                            return {
                                date: date.toISOString().split('T')[0],
                                score: healthScore + (Math.random() * 10 - 5)
                            };
                        }),
                        capacity: item.capacity || 1000,
                        currentUtilization: item.currentUtilization || item.current_utilization || 0
                    };
                });

                set((state) => {
                    const nonSupabaseAssets = state.assets.filter(a => !mappedAssets.some(ma => ma.id === a.id));
                    const updatedAssets = [...nonSupabaseAssets, ...mappedAssets];
                    const avgHealth = Math.round(updatedAssets.reduce((acc, a) => acc + a.healthScore, 0) / updatedAssets.length);
                    return {
                        assets: updatedAssets,
                        overallHealth: avgHealth,
                        notifications: updatedAssets.flatMap(a => a.detections).slice(0, 5)
                    };
                });
            }
        } catch (error) {
            console.error('Error syncing with Supabase:', error);
        } finally {
            set({ isLoading: false });
        }
    },

    addAsset: async (newAssetData, issueImage) => {
        const id = `ASSET-${newAssetData.city === 'Chennai' ? 'CH' : 'CBE'}-${Date.now()}`;
        const asset: Asset = {
            ...newAssetData,
            id,
            analysis: [{
                id: `VIS-${id}`,
                timestamp: new Date().toISOString(),
                imageUrl: issueImage || `https://images.unsplash.com/photo-${1500000000 + Math.floor(Math.random() * 1000)}?auto=format&fit=crop&q=80&w=800`,
                detectedIssue: issueImage ? 'Manual inspection record uploaded.' : 'New asset registered. Awaiting initial scan.',
                severity: 'Low',
                confidence: 100,
                recommendations: ['Perform initial integrity audit']
            }],
            detections: [],
            history: Array.from({ length: 7 }).map((_, day) => {
                const date = new Date();
                date.setDate(date.getDate() - (6 - day));
                return {
                    date: date.toISOString().split('T')[0],
                    score: newAssetData.healthScore
                };
            })
        };

        if (asset.city === 'Chennai') {
            try {
                await fetch('/api/chennai-assets', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        id: asset.id,
                        name: asset.name,
                        type: asset.type,
                        location: asset.location,
                        lat: asset.coordinates.lat,
                        lng: asset.coordinates.lng,
                        healthScore: asset.healthScore,
                        status: asset.status,
                        lastInspection: asset.lastInspection,
                        trend: asset.trend,
                        imageUrl: issueImage,
                        capacity: asset.capacity,
                        currentUtilization: asset.currentUtilization
                    })
                });
            } catch (err) {
                console.error('Failed to sync new asset to TiDB:', err);
            }
        }

        set((state) => ({
            assets: [asset, ...state.assets]
        }));
    },

    updateAsset: async (id, updates) => {
        set((state) => ({
            assets: state.assets.map(a => a.id === id ? { ...a, ...updates } : a)
        }));

        const asset = get().assets.find(a => a.id === id);
        if (asset && asset.city === 'Chennai') {
            // Note: We'd typically have a PUT /api/chennai-assets/[id] here
            console.log('Update sync for Chennai not fully implemented in API yet, but state is updated locally.');
        }
    },

    updateVisuals: () => {
        // No-op to ensure numbers do not dynamically change and remain completely static to match the database.
    },
}));
