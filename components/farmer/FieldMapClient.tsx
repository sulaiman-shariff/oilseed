'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

// Dynamically import Leaflet components to avoid SSR issues
const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { ssr: false }
);

const TileLayer = dynamic(
  () => import('react-leaflet').then((mod) => mod.TileLayer),
  { ssr: false }
);

const Polygon = dynamic(
  () => import('react-leaflet').then((mod) => mod.Polygon),
  { ssr: false }
);

const Marker = dynamic(
  () => import('react-leaflet').then((mod) => mod.Marker),
  { ssr: false }
);

const Popup = dynamic(
  () => import('react-leaflet').then((mod) => mod.Popup),
  { ssr: false }
);

interface FieldMapClientProps {
  field: {
    name: string;
    lat: number;
    lon: number;
    polygon?: any;
  };
  satelliteThumb?: string;
}

export default function FieldMapClient({ field, satelliteThumb }: FieldMapClientProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-full h-96 bg-gray-100 rounded-lg flex items-center justify-center">
        <div className="text-gray-600">Loading map...</div>
      </div>
    );
  }

  const center: [number, number] = [field.lat, field.lon];
  
  // Extract polygon coordinates if available
  let polygonPositions: [number, number][] | null = null;
  if (field.polygon?.coordinates?.[0]) {
    polygonPositions = field.polygon.coordinates[0].map((coord: number[]) => [coord[1], coord[0]] as [number, number]);
  }

  return (
    <div className="w-full h-96 rounded-lg overflow-hidden shadow-lg relative">
      <MapContainer
        center={center}
        zoom={15}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {polygonPositions && (
          <Polygon
            positions={polygonPositions}
            pathOptions={{
              color: 'green',
              fillColor: 'lightgreen',
              fillOpacity: 0.4,
              weight: 3
            }}
          >
            <Popup>
              <div className="text-sm">
                <div className="font-semibold">{field.name}</div>
                <div className="text-gray-600">Field Boundary</div>
              </div>
            </Popup>
          </Polygon>
        )}
        
        <Marker position={center}>
          <Popup>
            <div className="text-sm">
              <div className="font-semibold">{field.name}</div>
              <div className="text-gray-600">
                {field.lat.toFixed(4)}, {field.lon.toFixed(4)}
              </div>
            </div>
          </Popup>
        </Marker>
      </MapContainer>
      
      {satelliteThumb && (
        <div className="absolute bottom-4 right-4 bg-white p-2 rounded shadow">
          <img src={satelliteThumb} alt="Satellite" className="w-32 h-32 object-cover rounded" />
          <div className="text-xs text-center mt-1 text-gray-600">Latest Satellite</div>
        </div>
      )}
    </div>
  );
}

