import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

// Initialize admin client to bypass RLS policies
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
                console.error("Supabase Fetch Error in assets API:", error);
            }

            if (!error && data && data.length > 0) {
                // Map database columns to match the fields expected by the admin frontend
                const mapped = data.map((item: any) => {
                    const health = item.health_score || 100;
                    let criticality = 40;
                    if (health < 60) criticality = 95;
                    else if (health < 85) criticality = 75;

                    return {
                        asset_id: item.id,
                        asset_type: item.type || 'Road',
                        name: item.name,
                        location: item.location,
                        progress: health,
                        criticality: criticality,
                        priority_score: (criticality * 0.7) + ((100 - health) * 0.3),
                        priority_rank: 0,
                        status: item.status || 'Healthy',
                        district_name: item.districts ? item.districts.name : 'Chennai',
                        lat: Number(item.lat) || 13.0827,
                        lng: Number(item.lng) || 80.2707
                    };
                });

                return NextResponse.json(mapped);
            }
        }
        return NextResponse.json({ error: 'Supabase not configured' }, { status: 404 });
    } catch (error) {
        console.error('Supabase Fetch Error:', error);
        return NextResponse.json({ error: 'Database error' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const assets = await request.json();

        if (supabaseUrl && supabaseUrl !== 'https://your-supabase-project.supabase.co') {
            // Update each asset status and health score selectively in Supabase
            // This prevents violating NOT NULL constraints on columns like lat/lng
            for (const asset of assets) {
                const { error } = await supabaseAdmin
                    .from('assets')
                    .update({
                        status: asset.status,
                        health_score: asset.progress
                    })
                    .eq('id', asset.asset_id);
                
                if (error) {
                    console.error(`Failed to update asset ${asset.asset_id} in Supabase:`, error);
                }
            }
        }

        let csvContent = 'asset_id,asset_type,name,location,progress,criticality,priority,status\n';
        assets.forEach((asset: any) => {
            const row = [
                asset.asset_id,
                asset.asset_type,
                `"${asset.name}"`,
                `"${asset.location}"`,
                asset.progress,
                asset.criticality,
                asset.priority_rank || 0,
                `"${asset.status}"`
            ].join(',');
            csvContent += row + '\n';
        });

        const filePath = path.join(process.cwd(), 'src', 'data', 'chennai-infrastructure.csv');
        const publicFilePath = path.join(process.cwd(), 'public', 'data', 'chennai-infrastructure.csv');

        fs.writeFileSync(filePath, csvContent);
        if (fs.existsSync(path.dirname(publicFilePath))) {
            fs.writeFileSync(publicFilePath, csvContent);
        }

        return NextResponse.json({ success: true, db_synced: !!supabaseUrl });
    } catch (error) {
        console.error('Sync Error:', error);
        return NextResponse.json({ success: false, error: 'Failed to sync' }, { status: 500 });
    }
}
