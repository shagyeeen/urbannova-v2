import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const TAMIL_NADU_DISTRICTS = [
  "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore", "Dharmapuri", "Dindigul", 
  "Erode", "Kallakurichi", "Kanchipuram", "Kanyakumari", "Karur", "Krishnagiri", "Madurai", 
  "Mayiladuthurai", "Nagapattinam", "Namakkal", "Nilgiris", "Perambalur", "Pudukkottai", 
  "Ramanathapuram", "Ranipet", "Salem", "Sivaganga", "Tenkasi", "Thanjavur", "Theni", 
  "Thoothukudi", "Tiruchirappalli", "Tirunelveli", "Tirupathur", "Tiruppur", "Tiruvallur", 
  "Tiruvannamalai", "Tiruvarur", "Vellore", "Viluppuram", "Virudhunagar"
];

export async function POST(request: Request) {
    try {
        const { message, history } = await request.json();
        const apiKey = process.env.GROQ_API_KEY;
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
        const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

        if (!apiKey) {
            return NextResponse.json({ error: 'AI Engine Key not configured' }, { status: 500 });
        }

        const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

        let liveContext = "";
        let assets: any[] = [];
        
        if (supabaseUrl && supabaseUrl !== 'https://your-supabase-project.supabase.co') {
            try {
                const { data, error } = await supabaseAdmin
                    .from('assets')
                    .select(`
                        *,
                        districts (
                            name
                        )
                    `);
                if (!error && data && data.length > 0) {
                    assets = data.map((item: any) => ({
                        id: item.id,
                        name: item.name,
                        district_name: item.districts ? item.districts.name : 'Unknown',
                        type: item.type || 'Road',
                        status: item.status || 'Healthy',
                        health_score: item.health_score || 100,
                        location: item.location || 'Unknown'
                    }));
                }
            } catch (dbErr) {
                console.error("Failed to fetch from Supabase in Chat API:", dbErr);
            }
        }

        // Fallback to local CSV if Supabase failed or returned no data
        if (assets.length === 0) {
            try {
                const fs = require('fs');
                const path = require('path');
                const csvPath = path.join(process.cwd(), 'src', 'data', 'chennai-infrastructure.csv');
                if (fs.existsSync(csvPath)) {
                    const csvData = fs.readFileSync(csvPath, 'utf8');
                    const lines = csvData.split('\n').filter(Boolean);
                    assets = lines.slice(1).map((line: string) => {
                        const parts = line.split(',');
                        return {
                            id: (parts[0] || '').replace(/"/g, '').trim(),
                            type: (parts[1] || '').replace(/"/g, '').trim(),
                            name: (parts[2] || '').replace(/"/g, '').trim(),
                            location: (parts[3] || '').replace(/"/g, '').trim(),
                            health_score: Number(parts[4]) || 100,
                            criticality: Number(parts[5]) || 40,
                            status: (parts[7] || '').replace(/"/g, '').trim(),
                            district_name: 'Chennai'
                        };
                    });
                }
            } catch (csvErr) {
                console.error("Failed to parse CSV fallback in Chat API:", csvErr);
            }
        }

        if (assets.length > 0) {
            const totalAssets = assets.length;
            const criticalCount = assets.filter((a: any) => a.status?.toLowerCase() === 'critical' || a.status?.toLowerCase() === 'severely damaged').length;
            const warningCount = assets.filter((a: any) => a.status?.toLowerCase() === 'warning' || a.status?.toLowerCase() === 'faulty').length;
            const healthyCount = totalAssets - criticalCount - warningCount;
            
            const allAssetsMapped = assets.map((a: any) => 
                `ID: ${a.id} | Name: ${a.name} | District: ${a.district_name || 'Chennai'} | Type: ${a.type || 'Road'} | Status: ${a.status} | Health: ${a.health_score || 100}% | Location: ${a.location}`
            );
            
            liveContext = `
Live System State:
- Total monitored assets: ${totalAssets}
- Critical status assets count: ${criticalCount}
- Warning status assets count: ${warningCount}
- Healthy status assets count: ${healthyCount}
- Complete City Infrastructure Directory (All Monitored Assets):
  ${allAssetsMapped.join('\n  ')}
`;
        }

        // Retrieve the districts from Supabase or fallback to the full list of all 38 Tamil Nadu districts!
        let dbDistrictsList: string[] = [];
        if (supabaseUrl && supabaseUrl !== 'https://your-supabase-project.supabase.co') {
            try {
                const { data: dbDistricts, error: distError } = await supabaseAdmin
                    .from('districts')
                    .select('name')
                    .order('name', { ascending: true });
                if (!distError && dbDistricts && dbDistricts.length > 0) {
                    dbDistrictsList = dbDistricts.map((d: any) => d.name);
                }
            } catch (dbErr) {
                console.error("Failed to fetch districts in Chat API:", dbErr);
            }
        }

        if (dbDistrictsList.length === 0) {
            dbDistrictsList = TAMIL_NADU_DISTRICTS;
        }

        const districtsLiveContext = `
TAMIL NADU REGISTERED DISTRICTS CATALOG (Total: ${dbDistrictsList.length} Districts):
- ${dbDistrictsList.join('\n- ')}
`;

        const systemPrompt = `
You are the Know your City AI, a highly technical strategic decision support model for municipal administration.
You have direct, real-time access to the city infrastructure database and districts catalog.
Here is the current live system context:
${liveContext}
${districtsLiveContext}

Answer the administrator's operational query with absolute professionalism, technical depth, and strategic recommendations.
Reference specific critical assets from the context when necessary. Suggest remediation timelines and safety protocols.

IMPORTANT FORMATTING RULES:
1. NEVER use markdown bold syntax like double asterisks (**). Instead, use plain UPPERCASE text to emphasize headers or titles.
2. NEVER use hash symbols (# or ##) for headers. Simply write the header in UPPERCASE.
3. If listing critical assets or district summaries, ALWAYS format them into a clean, aligned ASCII table.
   Example:
   | ID | NAME | DISTRICT | STATUS | HEALTH |
   |---|---|---|---|---|
   | ASSET-CH-3003 | Taramani Signal | Chennai | Critical | 53% |
4. Keep the tone authoritative, concise, and beautifully structured.
5. NEVER mention your underlying AI model name (like Llama, Groq, or Meta) or database provider (like Supabase) under any circumstances. If asked, refer to yourself as the Know your City AI built on the Neural City Engine, and your database as the Chennai Infrastructure Grid.
`;

        const messages = [
            { role: 'system', content: systemPrompt },
            ...(history || []).map((msg: any) => ({
                role: msg.role === 'user' ? 'user' : 'assistant',
                content: msg.content
            })),
            { role: 'user', content: message }
        ];

        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'llama-3.3-70b-versatile',
                messages: messages,
                temperature: 0.3, // Lower temperature for extremely precise table structures
                max_tokens: 4000
            })
        });

        const data = await response.json();
        if (!response.ok) {
            console.error("Groq API error response:", data);
            return NextResponse.json({ 
                error: 'AI Engine communication failed', 
                details: data.error?.message || JSON.stringify(data) 
            }, { status: response.status });
        }
        const aiContent = data.choices?.[0]?.message?.content || 'Uplink synchronization failed.';

        return NextResponse.json({ content: aiContent });
    } catch (error: any) {
        console.error('Admin AI Chat Error:', error);
        return NextResponse.json({ error: 'Know your City AI processing failed', details: error.message }, { status: 500 });
    }
}
