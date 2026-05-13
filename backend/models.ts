import Database from 'better-sqlite3';

const db = new Database('fujitech.db');
db.pragma('journal_mode = WAL');

// Simple initialization of tables
db.exec(`
  CREATE TABLE IF NOT EXISTS equipments (
    id TEXT PRIMARY KEY,
    name TEXT,
    type TEXT,
    status TEXT,
    assignedTo TEXT,
    location TEXT,
    purchaseDate TEXT,
    purchasePrice REAL,
    warrantyEnding TEXT,
    nextMaintenance TEXT,
    specs TEXT,
    serialNumber TEXT,
    brand TEXT,
    model TEXT,
    department TEXT,
    warrantyExpiry TEXT
  );
  CREATE TABLE IF NOT EXISTS tickets (
    id TEXT PRIMARY KEY,
    title TEXT,
    description TEXT,
    status TEXT,
    priority TEXT,
    author TEXT,
    assignee TEXT,
    equipmentId TEXT,
    department TEXT,
    date TEXT,
    comments TEXT
  );
  CREATE TABLE IF NOT EXISTS maintenances (
    id TEXT PRIMARY KEY,
    equipmentId TEXT,
    type TEXT,
    scheduledDate TEXT,
    status TEXT,
    technician TEXT,
    description TEXT,
    notes TEXT,
    estimatedCost REAL,
    coveredByWarranty INTEGER,
    date TEXT,
    ticketId TEXT
  );
  CREATE TABLE IF NOT EXISTS vendors (
    id TEXT PRIMARY KEY,
    name TEXT,
    contactName TEXT,
    email TEXT,
    phone TEXT,
    category TEXT,
    status TEXT
  );
  CREATE TABLE IF NOT EXISTS purchases (
    id TEXT PRIMARY KEY,
    title TEXT,
    price REAL,
    description TEXT,
    date TEXT,
    status TEXT,
    author TEXT,
    justification TEXT
  );
`);

export const DB = db;
