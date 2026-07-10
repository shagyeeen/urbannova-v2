export type AssetType = 'Road' | 'Bridge' | 'Drainage' | 'Traffic Signal' | 'Pipeline';
export type HealthStatus = 'Healthy' | 'Warning' | 'Critical';
export type DamageSeverity = 'Low' | 'Medium' | 'High';

export interface VisualAnalysis {
    id: string;
    timestamp: string;
    imageUrl: string;
    videoUrl?: string;
    detectedIssue: string;
    severity: DamageSeverity;
    confidence: number; // percentage
    recommendations: string[];
}

export interface DetectionProgress {
    step: string;
    timestamp: string;
}

export interface DamageDetection {
    id: string;
    timestamp: string;
    assetId: string;
    severity: HealthStatus;
    description: string;
    issue: string;
    isResolved?: boolean;
    resolvedAt?: string;
    actionTaken?: string;
    progress?: DetectionProgress[];
}

export type City = 'Chennai' | 'Coimbatore';

export interface HealthHistory {
    date: string;
    score: number;
}

export interface Asset {
    id: string;
    name: string;
    location: string;
    city: City;
    coordinates: { lat: number; lng: number };
    type: AssetType;
    analysis: VisualAnalysis[];
    healthScore: number;
    status: HealthStatus;
    lastInspection: string;
    trend: 'improving' | 'declining' | 'stable';
    capacity: number; // e.g., max vehicles/hour or max flow rate
    currentUtilization: number; // current usage
    detections: DamageDetection[];
    history: HealthHistory[];
}

export interface AppState {
    assets: Asset[];
    selectedCity: City;
    overallHealth: number;
    notifications: DamageDetection[];
    isLoading: boolean;
    updateVisuals: () => void;
    getAssetById: (id: string) => Asset | undefined;
    setSelectedCity: (city: City) => void;
    resolveIssue: (assetId: string, detectionId: string, action: string) => void;
    addProgressStep: (assetId: string, detectionId: string, step: string) => void;
    syncChennaiData: () => Promise<void>;
    addAsset: (asset: Omit<Asset, 'id' | 'analysis' | 'detections' | 'history'>, issueImage?: string) => Promise<void>;
    updateAsset: (id: string, updates: Partial<Asset>) => Promise<void>;
}
