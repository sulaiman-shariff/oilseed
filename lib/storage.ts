import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export function readJSON<T>(filename: string): T {
  const filePath = path.join(DATA_DIR, filename);
  
  if (!fs.existsSync(filePath)) {
    // Initialize with empty array or object
    const initialData = filename.includes('timeseries') || filename.includes('readings') ? [] : 
                       filename === 'users.json' || filename === 'fields.json' ? [] : {};
    writeJSON(filename, initialData);
    return initialData as T;
  }
  
  const data = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(data) as T;
}

export function writeJSON<T>(filename: string, data: T): void {
  const filePath = path.join(DATA_DIR, filename);
  
  // Create backup if file exists
  if (fs.existsSync(filePath)) {
    const backupPath = filePath + '.backup';
    fs.copyFileSync(filePath, backupPath);
  }
  
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

export function appendToJSON<T>(filename: string, record: T): void {
  const data = readJSON<T[]>(filename);
  data.push(record);
  writeJSON(filename, data);
}

// Initialize empty data files
const dataFiles = [
  'users.json',
  'fields.json',
  'soil.json',
  'market.json',
  'sensor_readings.json',
  'ndvi_timeseries.json',
  'testimonials.json',
  'schemes.json'
];

dataFiles.forEach(file => {
  const filePath = path.join(DATA_DIR, file);
  if (!fs.existsSync(filePath)) {
    const initialData = file.includes('timeseries') || file.includes('readings') ? [] : 
                       file === 'users.json' || file === 'fields.json' || file === 'testimonials.json' ? [] : 
                       file === 'soil.json' || file === 'market.json' || file === 'schemes.json' ? {} : [];
    fs.writeFileSync(filePath, JSON.stringify(initialData, null, 2), 'utf-8');
  }
});

