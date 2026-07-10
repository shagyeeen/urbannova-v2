import { NextResponse } from 'next/server';
import pool from '@/lib/tidb';

// GET remains the same...
export async function GET() {
    try {
        const [rows] = await pool.query('SELECT * FROM chennai_assets');
        return NextResponse.json(rows);
    } catch (error: any) {
        console.error('TiDB Fetch Error:', error);
        return NextResponse.json({ error: 'Failed to fetch Chennai assets', details: error.message }, { status: 500 });
    }
}

// POST for both Seeding AND Single Creation
export async function POST(req: Request) {
    try {
        const body = await req.json();

        // If 'seed' specified, run initialization loop
        if (body.seed === true) {
            await pool.query(`
                CREATE TABLE IF NOT EXISTS chennai_assets (
                    id VARCHAR(255) PRIMARY KEY,
                    name VARCHAR(255),
                    type VARCHAR(255),
                    location VARCHAR(255),
                    lat DOUBLE,
                    lng DOUBLE,
                    healthScore INT,
                    status VARCHAR(50),
                    lastInspection VARCHAR(50),
                    trend VARCHAR(50),
                    imageUrl LONGTEXT,
                    capacity INT,
                    currentUtilization INT
                )
            `);

            // Migration: Ensure new columns exist
            try {
                await pool.query('ALTER TABLE chennai_assets ADD COLUMN capacity INT DEFAULT 1000');
                await pool.query('ALTER TABLE chennai_assets ADD COLUMN currentUtilization INT DEFAULT 0');
                await pool.query('ALTER TABLE chennai_assets ADD COLUMN imageUrl LONGTEXT');
            } catch (e) {}

            const chennaiAssets = [
                { id: 'ASSET-CH-3000', name: 'Kathipara Flyover Alpha', type: 'Bridge', location: 'Guindy', lat: 13.0117, lng: 80.2207, healthScore: 95, status: 'Healthy', lastInspection: '2026-03-07', trend: 'stable', capacity: 5000, currentUtilization: 3200 },
                { id: 'ASSET-CH-3001', name: 'Anna Salai Sector 4', type: 'Road', location: 'Teynampet', lat: 13.0405, lng: 80.2505, healthScore: 75, status: 'Warning', lastInspection: '2026-03-07', trend: 'declining', capacity: 10000, currentUtilization: 9500 },
                { id: 'ASSET-CH-3002', name: 'Koyambedu Drainage Node', type: 'Drainage', location: 'Koyambedu', lat: 13.0722, lng: 80.1912, healthScore: 90, status: 'Healthy', lastInspection: '2026-03-07', trend: 'stable', capacity: 2000, currentUtilization: 400 },
                { id: 'ASSET-CH-3003', name: 'Taramani Smart Grid Signal', type: 'Traffic Signal', location: 'Taramani', lat: 12.9863, lng: 80.2452, healthScore: 55, status: 'Critical', lastInspection: '2026-03-07', trend: 'declining', capacity: 300, currentUtilization: 290 },
                { id: 'ASSET-CH-3004', name: 'Chembarambakkam Main Pipeline', type: 'Pipeline', location: 'Poonamallee', lat: 13.0450, lng: 80.0570, healthScore: 95, status: 'Healthy', lastInspection: '2026-03-07', trend: 'stable', capacity: 8000, currentUtilization: 5500 },
                { id: 'ASSET-CH-3005', name: 'Marina Beach Road Stretch', type: 'Road', location: 'Marina', lat: 13.0500, lng: 80.2824, healthScore: 80, status: 'Warning', lastInspection: '2026-03-07', trend: 'stable', capacity: 6000, currentUtilization: 4200 }
            ];

            for (const asset of chennaiAssets) {
                await pool.query(
                    'REPLACE INTO chennai_assets (id, name, type, location, lat, lng, healthScore, status, lastInspection, trend, imageUrl, capacity, currentUtilization) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                    [asset.id, asset.name, asset.type, asset.location, asset.lat, asset.lng, asset.healthScore, asset.status, asset.lastInspection, asset.trend, null, asset.capacity, asset.currentUtilization]
                );
            }
            return NextResponse.json({ message: 'Chennai assets initialized with capacity metrics' });
        }

        // Otherwise, handle SINGLE Create
        const { id, name, type, location, lat, lng, healthScore, status, lastInspection, trend, imageUrl, capacity, currentUtilization } = body;
        await pool.query(
            'INSERT INTO chennai_assets (id, name, type, location, lat, lng, healthScore, status, lastInspection, trend, imageUrl, capacity, currentUtilization) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [id, name, type, location, lat, lng, healthScore, status, lastInspection, trend, imageUrl, capacity || 1000, currentUtilization || 0]
        );

        return NextResponse.json({ message: 'Asset created successfully', id });
    } catch (error: any) {
        console.error('TiDB Request Error:', error);
        return NextResponse.json({ error: 'Request processing failed', details: error.message }, { status: 500 });
    }
}
