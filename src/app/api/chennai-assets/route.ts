import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const CHENNAI_ASSETS_FALLBACK = [
    { id: 'ASSET-CH-3000', name: 'Kathipara Flyover Alpha', type: 'Bridge', location: 'Guindy', lat: 13.0117, lng: 80.2207, healthScore: 95, status: 'Healthy', lastInspection: '2026-03-07', trend: 'stable', capacity: 5000, currentUtilization: 3200, district_name: 'Chennai' },
    { id: 'ASSET-CH-3001', name: 'Anna Salai Sector 4', type: 'Road', location: 'Teynampet', lat: 13.0405, lng: 80.2505, healthScore: 75, status: 'Warning', lastInspection: '2026-03-07', trend: 'declining', capacity: 10000, currentUtilization: 9500, district_name: 'Chennai' },
    { id: 'ASSET-CH-3002', name: 'Koyambedu Drainage Node', type: 'Drainage', location: 'Koyambedu', lat: 13.0722, lng: 80.1912, healthScore: 90, status: 'Healthy', lastInspection: '2026-03-07', trend: 'stable', capacity: 2000, currentUtilization: 400, district_name: 'Chennai' },
    { id: 'ASSET-CH-3003', name: 'Taramani Smart Grid Signal', type: 'Traffic Signal', location: 'Taramani', lat: 12.9863, lng: 80.2452, healthScore: 55, status: 'Critical', lastInspection: '2026-03-07', trend: 'declining', capacity: 300, currentUtilization: 290, district_name: 'Chennai' },
    { id: 'ASSET-CH-3004', name: 'Chembarambakkam Main Pipeline', type: 'Pipeline', location: 'Poonamallee', lat: 13.0450, lng: 80.0570, healthScore: 95, status: 'Healthy', lastInspection: '2026-03-07', trend: 'stable', capacity: 8000, currentUtilization: 5500, district_name: 'Chennai' },
    { id: 'ASSET-CH-3005', name: 'Marina Beach Road Stretch', type: 'Road', location: 'Marina', lat: 13.0500, lng: 80.2824, healthScore: 80, status: 'Warning', lastInspection: '2026-03-07', trend: 'stable', capacity: 6000, currentUtilization: 4200, district_name: 'Chennai' }
];

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

// Server-side client using Service Role Key to bypass RLS limits
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

export async function GET() {
    try {
        if (supabaseUrl && supabaseUrl !== 'https://your-supabase-project.supabase.co') {
            const { data, error } = await supabaseAdmin
                .from('assets')
                .select(`
                    *,
                    districts (
                        name
                    )
                `);
            
            if (error) {
                console.error("Supabase Query Error in chennai-assets API:", error);
            }

            if (!error && data && data.length > 0) {
                const flattened = data.map((item: any) => ({
                    id: item.id,
                    name: item.name,
                    type: item.type,
                    location: item.location,
                    lat: item.lat,
                    lng: item.lng,
                    healthScore: item.health_score,
                    status: item.status,
                    lastInspection: item.last_inspection,
                    trend: item.trend,
                    imageUrl: item.image_url,
                    capacity: item.capacity,
                    currentUtilization: item.current_utilization,
                    district_name: item.districts ? item.districts.name : 'Chennai'
                }));
                return NextResponse.json(flattened);
            }
        }
        return NextResponse.json(CHENNAI_ASSETS_FALLBACK);
    } catch (error: any) {
        console.error('Supabase Fetch Error, falling back to mock data:', error);
        return NextResponse.json(CHENNAI_ASSETS_FALLBACK);
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();

        if (body.seed === true) {
            return NextResponse.json({ message: 'Seed request processed. Please run npm run seed to populate 130+ assets.' });
        }

        const { id, name, type, location, lat, lng, healthScore, status, lastInspection, trend, imageUrl, capacity, currentUtilization, city } = body;
        if (supabaseUrl && supabaseUrl !== 'https://your-supabase-project.supabase.co') {
            let district_id = 'CH-DIS';
            if (city === 'Coimbatore') district_id = 'CBE-DIS';
            else if (city === 'Madurai') district_id = 'MDU-DIS';
            else if (city === 'Erode') district_id = 'ERD-DIS';
            else if (city === 'Namakkal') district_id = 'NMK-DIS';

            const { error } = await supabaseAdmin.from('assets').insert([{
                id,
                name,
                type,
                location,
                lat,
                lng,
                health_score: healthScore,
                status,
                last_inspection: lastInspection || new Date().toISOString().split('T')[0],
                trend,
                image_url: imageUrl,
                capacity: capacity || 1000,
                current_utilization: currentUtilization || 0,
                district_id
            }]);
            if (error) throw error;
        }

        return NextResponse.json({ message: 'Asset created successfully', id });
    } catch (error: any) {
        console.error('Supabase Request Error:', error);
        return NextResponse.json({ error: 'Request processing failed', details: error.message }, { status: 500 });
    }
}
