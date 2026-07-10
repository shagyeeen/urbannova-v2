// scripts/seed-supabase.js
// Automatic seeder for Supabase containing 130+ realistic assets across 5 Tamil Nadu districts.

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey || supabaseUrl.includes('your-supabase')) {
    console.error("Error: Supabase environment variables are missing or not configured in .env.local.");
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const DISTRICTS = [
    { id: 'CH-DIS', name: 'Chennai', zone: 'North-East', safety_index: 0.94 },
    { id: 'CBE-DIS', name: 'Coimbatore', zone: 'West', safety_index: 0.97 },
    { id: 'MDU-DIS', name: 'Madurai', zone: 'South', safety_index: 0.95 },
    { id: 'ERD-DIS', name: 'Erode', zone: 'West', safety_index: 0.96 },
    { id: 'NMK-DIS', name: 'Namakkal', zone: 'Central', safety_index: 0.98 }
];

const ADMIN_ROLES = [
    { email: 'shynewebhosters@gmail.com', role: 'Superadmin' },
    { email: 'shynewebh1@gmail.com', role: 'Supervisor' },
    { email: 'shyneshalom@gmail.com', role: 'Worker' }
];

// Helper to generate assets dynamically
function generateAssets() {
    const assets = [];
    const types = ['Road', 'Bridge', 'Drainage', 'Traffic Signal', 'Pipeline', 'Highway'];
    const statuses = ['Healthy', 'Warning', 'Critical'];

    const districtDetails = {
        'CH-DIS': {
            center: { lat: 13.0827, lng: 80.2707 },
            locations: ['Nungambakkam High Rd', 'Guindy Industrial Estate', 'T-Nagar Commercial Zone', 'Adyar Bridge St', 'OMR Expressway Sec 2', 'ECR Coastal Corridor', 'Koyambedu Grid', 'Velachery Lake Flyover', 'Anna Salai Stretch 3', 'Tambaram Railway Overpass', 'Chromepet Main Road', 'Porur Bypass Pipeline', 'Mount Road Sector 1', 'Mylapore Temple Area', 'Egmore Bridge Route', 'Royapettah Drainage Gate', 'Saidapet Canal Grid', 'Perambur Loco Flyover', 'Central Station Ring', 'Kathipara Interchange', 'Madhavaram Expressway', 'Thiruvanmiyur Crossing', 'Pallavaram Highway', 'Poonamallee Supply Duct', 'Ambattur Sector 4', 'Vandalur Outer Ring Road'],
            prefix: 'CH'
        },
        'CBE-DIS': {
            center: { lat: 11.0168, lng: 76.9558 },
            locations: ['Gandhipuram Flyover', 'Avinashi Rd Highway', 'RS Puram Smart St', 'Ukkadam Lake Conduit', 'Race Course Ring Rd', 'Saravanampatti IT Grid', 'Singanallur High St', 'Ganapathy Water Pipeline', 'Peelamedu Tech Park Road', 'Podanur Overbridge', 'Town Hall Crossroad', 'Sathy Road Bypass', 'Trichy Road Sec 3', 'Mettupalayam Highway Sector A', 'Kovaipudur Mountain Duct', 'Ramanathapuram Grid', 'Sulur Airbase Crossing', 'Vadavalli Pipeline North', 'Thudiyalur Junction Road', 'Karamadai Railway Bridge', 'Perur Temple Corridor', 'Kuniamuthur Drainage Node', 'Ondipudur Flyover Bypass', 'Civil Aerodrome Road', 'Saibaba Colony Signal Grid', 'Kurichi Lake Drainage Gate'],
            prefix: 'CBE'
        },
        'MDU-DIS': {
            center: { lat: 9.9252, lng: 78.1198 },
            locations: ['Mattuthavani Bus Ring', 'Goripalayam Main Crossing', 'Anna Nagar Shopping Corridor', 'Teppakulam Feeder Duct', 'Arapalayam Ring Road', 'Sellur Bridge Pass', 'Thirumangalam High Road', 'Melur Highway Stretch', 'Simmakkal Junction Road', 'Kalavasal Crossing Grid', 'Palanganatham Overbridge', 'Madurai Fort Ring Road', 'Avaniyapuram Drainage Main', 'Villapuram Water Pipeline', 'Koodal Nagar Industrial Rd', 'Tallakulam Main St', 'Othakadai High Way Sector C', 'Samayanallur Bridge Link', 'Tirunagar Sector Road', 'Sholavandan Pipeline Outer', 'Usilampatti Highway Gateway', 'Vadipatti Signal Grid', 'Karuppayurani High Road', 'Pandi Kovil Ring Crossing', 'Pasumalai Mountain Pass', 'Alagarkoil Road Stretch'],
            prefix: 'MDU'
        },
        'ERD-DIS': {
            center: { lat: 11.3410, lng: 77.7172 },
            locations: ['Brough Road Main', 'Perundurai Rd Highway', 'Nethaji Market Corridor', 'Kalingarayan Canal Duct', 'Sathy Road Crossing B', 'Moolapalayam Gate', 'Thindal Bypass Flyover', 'Solar Bus Terminal Ring', 'Surampatti Drainage Grid', 'Veerappanchatram Canal Pass', 'Karungalpalayam Water Duct', 'Erode Junction Ring Overpass', 'Rangampalayam Main Road', 'Chithode National Highway Link', 'Komarapalayam Bridge Main', 'Bhavani River Road Stretch', 'Pallipalayam Pipeline Grid', 'Modakkurichi Supply Line', 'Kodumudi Highway Sector D', 'Sankari Bypass Route', 'Periyar Nagar Signal Crossing', 'Kanjikoil Sector Road', 'Chennimalai Hill Pass Road', 'Sivagiri Outer Pipeline', 'Appakudal Industrial Road', 'Nasiyanur Highway Extension'],
            prefix: 'ERD'
        },
        'NMK-DIS': {
            center: { lat: 11.2189, lng: 78.1672 },
            locations: ['Tiruchengode Road Main', 'Collectorate Junction Rd', 'Namakkal Fort Ring Pass', 'Senthamangalam Crossing A', 'Mohanur Water Conduit', 'Paramathi Highway Sec 1', 'Rasipuram Smart Corridor', 'Velur Road Overbridge', 'Tiruchengodu Bypass Pipeline', 'Namakkal Bypass NH44 Link', 'Sendamangalam Sector Road', 'Pudur Drainage Channel', 'Mallur Highway Stretch', 'Komarapalayam Pipeline North', 'Erumpatti Junction Grid', 'Jedarpalayam Canal Duct', 'Vennandur Sector Road', 'Mallasamudram High St', 'Elachipalayam Bypass Gate', 'Pallipalayam Link Route', 'Namagiripettai Mountain Pass', 'Kalappanayakkanpatti Road', 'Alampatti Junction Signal', 'Erumapatty Supply Line', 'Kabilarmalai Outer Pipeline', 'Valayapatti Crossing Grid'],
            prefix: 'NMK'
        }
    };

    let globalCounter = 3000;

    Object.keys(districtDetails).forEach((distId) => {
        const details = districtDetails[distId];
        const numAssets = details.locations.length; // Will generate 26 assets per district

        for (let i = 0; i < numAssets; i++) {
            const locName = details.locations[i];
            const type = types[i % types.length];
            const latOffset = ((i * 19) % 100) / 1000 - 0.05;
            const lngOffset = ((i * 29) % 100) / 1000 - 0.05;
            const healthScore = 95 - (i % 8) * 7;
            
            let status = 'Healthy';
            if (healthScore < 60) status = 'Critical';
            else if (healthScore < 85) status = 'Warning';

            assets.push({
                id: `ASSET-${details.prefix}-${globalCounter++}`,
                name: `${locName} ${type === 'Road' || type === 'Highway' ? 'Stretch' : type}`,
                type,
                location: locName,
                lat: Number((details.center.lat + latOffset).toFixed(6)),
                lng: Number((details.center.lng + lngOffset).toFixed(6)),
                health_score: healthScore,
                status,
                last_inspection: new Date(Date.now() - (i * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
                trend: i % 3 === 0 ? 'improving' : i % 3 === 1 ? 'declining' : 'stable',
                image_url: `https://images.unsplash.com/photo-${1500000000000 + i}?auto=format&fit=crop&q=80&w=800`,
                capacity: type === 'Road' || type === 'Highway' ? 10000 : type === 'Bridge' ? 5000 : type === 'Pipeline' ? 8000 : 2000,
                current_utilization: Math.floor(Math.random() * 4000),
                district_id: distId
            });
        }
    });

    return assets;
}

const GENERATED_ASSETS = generateAssets();

async function runSeeder() {
    console.log(`Starting Supabase Seeder... Seeding into ${supabaseUrl}`);

    try {
        // 1. Seed Districts
        console.log("Seeding districts...");
        const { error: dErr } = await supabase.from('districts').upsert(DISTRICTS);
        if (dErr) throw dErr;
        console.log(`Successfully seeded ${DISTRICTS.length} districts.`);

        // 2. Seed Admin Roles
        console.log("Seeding admin roles...");
        const { error: rErr } = await supabase.from('admin_roles').upsert(ADMIN_ROLES);
        if (rErr) throw rErr;
        console.log(`Successfully seeded ${ADMIN_ROLES.length} admin roles.`);

        // 3. Seed Assets (130 assets in chunks to prevent URL length limits if any)
        console.log(`Seeding ${GENERATED_ASSETS.length} assets...`);
        const chunkSize = 25;
        for (let i = 0; i < GENERATED_ASSETS.length; i += chunkSize) {
            const chunk = GENERATED_ASSETS.slice(i, i + chunkSize);
            const { error: aErr } = await supabase.from('assets').upsert(chunk);
            if (aErr) throw aErr;
            console.log(`Uploaded assets chunk ${i / chunkSize + 1} (${chunk.length} items)...`);
        }

        console.log("Database successfully seeded with 130+ urban assets and permissions!");
    } catch (err) {
        console.error("Seeding failed with error:", err.message || err);
        process.exit(1);
    }
}

runSeeder();
