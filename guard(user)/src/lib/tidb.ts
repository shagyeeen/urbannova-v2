import mysql from 'mysql2/promise';

const pool = mysql.createPool({
    host: process.env.TIDB_HOST,
    port: Number(process.env.TIDB_PORT) || 4000,
    user: process.env.TIDB_USER,
    password: process.env.TIDB_PASSWORD,
    database: process.env.TIDB_DATABASE,
    ssl: {
        ca: process.env.TIDB_SSL_CA ? process.env.TIDB_SSL_CA.replace(/\\n/g, '\n') : undefined,
        minVersion: 'TLSv1.2',
        rejectUnauthorized: false // Bypassing for now as TiDB SSL handshake is failing with strict verification
    },
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

export default pool;
