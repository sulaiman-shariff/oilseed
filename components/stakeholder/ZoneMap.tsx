'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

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

const Popup = dynamic(
  () => import('react-leaflet').then((mod) => mod.Popup),
  { ssr: false }
);

interface ZoneMapProps {
  fields: Array<{
    id: string;
    name: string;
    variety: string;
    lat: number;
    lon: number;
    polygon?: any;
    healthScore: number;
    predictedYield: number;
  }>;
  center: [number, number];
}

export default function ZoneMap({ fields, center }: ZoneMapProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-full h-[600px] bg-gray-100 rounded-lg flex items-center justify-center">
        <div className="text-gray-600">Loading map...</div>
      </div>
    );
  }

  const getHealthColor = (score: number) => {
    if (score > 85) return { color: '#16a34a', fillColor: '#86efac' };
    if (score > 70) return { color: '#eab308', fillColor: '#fef08a' };
    return { color: '#dc2626', fillColor: '#fca5a5' };
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-900">Zone Field Map</h2>
        <div className="flex gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-300 border-2 border-green-600 rounded"></div>
            <span>Good (&gt;85%)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-yellow-300 border-2 border-yellow-600 rounded"></div>
            <span>Moderate (70-85%)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-300 border-2 border-red-600 rounded"></div>
            <span>Poor (&lt;70%)</span>
          </div>
        </div>
      </div>

      <div className="w-full h-[600px] rounded-lg overflow-hidden">
        <MapContainer
          center={center}
          zoom={10}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {fields.map((field) => {
            if (!field.polygon?.coordinates?.[0]) return null;

            const positions: [number, number][] = field.polygon.coordinates[0].map(
              (coord: number[]) => [coord[1], coord[0]] as [number, number]
            );

            const colors = getHealthColor(field.healthScore);

            return (
              <Polygon
                key={field.id}
                positions={positions}
                pathOptions={{
                  color: colors.color,
                  fillColor: colors.fillColor,
                  fillOpacity: 0.5,
                  weight: 2
                }}
              >
                <Popup>
                  <div className="text-sm">
                    <div className="font-semibold text-lg mb-2">{field.name}</div>
                    <div className="space-y-1">
                      <div>
                        <span className="text-gray-600">Variety:</span>
                        <span className="ml-2 font-semibold capitalize">{field.variety}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Health Score:</span>
                        <span className="ml-2 font-semibold">{field.healthScore}%</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Predicted Yield:</span>
                        <span className="ml-2 font-semibold">{field.predictedYield} kg/ha</span>
                      </div>
                    </div>
                  </div>
                </Popup>
              </Polygon>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
}

