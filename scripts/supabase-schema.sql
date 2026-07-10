-- Supabase Database Schema for UrbanNova.AI

-- 1. Create districts reference table (Chennai, Coimbatore, Madurai, Erode, Namakkal)
CREATE TABLE IF NOT EXISTS districts (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    zone VARCHAR(100),
    safety_index DOUBLE PRECISION DEFAULT 1.0
);

-- 2. Create assets table (highways, roads, bridges, drainage, pipelines, traffic signals)
CREATE TABLE IF NOT EXISTS assets (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL, -- Road, Bridge, Drainage, Traffic Signal, Pipeline, Highway
    location VARCHAR(255) NOT NULL,
    lat DOUBLE PRECISION NOT NULL,
    lng DOUBLE PRECISION NOT NULL,
    health_score INT DEFAULT 100,
    status VARCHAR(50) DEFAULT 'Healthy', -- Healthy, Warning, Critical
    last_inspection DATE DEFAULT CURRENT_DATE,
    trend VARCHAR(50) DEFAULT 'stable', -- improving, declining, stable
    image_url TEXT,
    capacity INT DEFAULT 1000,
    current_utilization INT DEFAULT 0,
    district_id VARCHAR(255) REFERENCES districts(id) ON DELETE SET NULL
);

-- 3. Create admin_roles table (for secure admin access checking)
CREATE TABLE IF NOT EXISTS admin_roles (
    email VARCHAR(255) PRIMARY KEY,
    role VARCHAR(50) NOT NULL -- Superadmin, Supervisor, Worker
);

-- 4. Create complaints table (citizen and system hazard reports)
CREATE TABLE IF NOT EXISTS complaints (
    id VARCHAR(255) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100) NOT NULL, -- Road Pothole, Structural Damage, Pipe Leakage, Traffic Fault, Drainage Blockage
    severity VARCHAR(50) DEFAULT 'Medium', -- Low, Medium, High
    status VARCHAR(50) DEFAULT 'Pending', -- Pending, In Progress, Resolved
    user_email VARCHAR(255) NOT NULL, -- user mail id of reporter
    asset_id VARCHAR(255) REFERENCES assets(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP WITH TIME ZONE
);

-- 5. Create complaint_progress table (progress and query tracking log)
CREATE TABLE IF NOT EXISTS complaint_progress (
    id SERIAL PRIMARY KEY,
    complaint_id VARCHAR(255) REFERENCES complaints(id) ON DELETE CASCADE,
    step_name TEXT NOT NULL, -- Step details (e.g. 'Complaint Registered', 'Dispatched Team', 'Under Repair', 'Resolved')
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
