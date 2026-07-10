import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

export async function POST(request: Request) {
    try {
        const { id, status, progress } = await request.json();
        
        if (!id) {
            return NextResponse.json({ error: 'Asset ID required' }, { status: 400 });
        }

        // 1. Update Supabase
        if (supabaseUrl && supabaseUrl !== 'https://your-supabase-project.supabase.co') {
            const { error } = await supabaseAdmin
                .from('assets')
                .update({
                    status: status,
                    health_score: progress
                })
                .eq('id', id);
            
            if (error) {
                console.error(`Failed to update asset ${id} in Supabase:`, error);
            }
        }

        // 2. Local CSV fallback update
        try {
            const filePath = path.join(process.cwd(), 'src', 'data', 'chennai-infrastructure.csv');
            const publicFilePath = path.join(process.cwd(), 'public', 'data', 'chennai-infrastructure.csv');

            const updateCSV = (p: string) => {
                if (fs.existsSync(p)) {
                    let content = fs.readFileSync(p, 'utf8');
                    const lines = content.split('\n');
                    const updatedLines = lines.map((line, idx) => {
                        if (idx === 0) return line;
                        const parts = line.split(',');
                        if (parts[0] && parts[0].replace(/"/g, '').trim() === id) {
                            parts[4] = String(progress); // progress / health_score
                            parts[7] = `"${status}"`; // status
                        }
                        return parts.join(',');
                    });
                    fs.writeFileSync(p, updatedLines.join('\n'));
                }
            };

            updateCSV(filePath);
            updateCSV(publicFilePath);
        } catch (csvErr) {
            console.error("Failed to write to local CSV fallback during single update:", csvErr);
        }

        return NextResponse.json({ success: true, id, status, progress });
    } catch (err: any) {
        console.error("Single asset sync route error:", err);
        return NextResponse.json({ error: 'Failed to update asset', details: err.message }, { status: 500 });
    }
}
