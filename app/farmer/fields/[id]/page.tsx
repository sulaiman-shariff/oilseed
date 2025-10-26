'use client';

import { use } from 'react';
import useSWR from 'swr';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import AdvisoryCard from '@/components/farmer/AdvisoryCard';
import GovernmentCard from '@/components/farmer/GovernmentCard';

const FieldMapClient = dynamic(() => import('@/components/farmer/FieldMapClient'), { ssr: false });
const SensorChart = dynamic(() => import('@/components/farmer/SensorChart'), { ssr: false });

const fetcher = (url: string) => fetch(url).then(r => r.json());

export default function FieldDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  
  const { data: fieldsData } = useSWR('/api/fields', fetcher);
  const { data: forecastData } = useSWR(`/api/forecast_simple?fieldId=${id}`, fetcher);
  const { data: soilData } = useSWR(`/api/soil?fieldId=${id}`, fetcher);
  const { data: governmentData } = useSWR(`/api/government?userId=1`, fetcher);
  const { data: weatherData } = useSWR(
    fieldsData?.fields?.find((f: any) => f.id === id)
      ? `/api/weather?lat=${fieldsData.fields.find((f: any) => f.id === id).lat}&lon=${fieldsData.fields.find((f: any) => f.id === id).lon}&days=7`
      : null,
    fetcher
  );

  const field = fieldsData?.fields?.find((f: any) => f.id === id);

  if (!field) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-xl text-gray-600">Loading field details...</div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <Link href="/farmer" className="text-green-600 hover:underline mb-4 inline-block">
          ← Back to My Fields
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">{field.name}</h1>
        <p className="text-gray-600 mt-2">{field.district}, {field.state}</p>
      </div>

      {/* Field Info Cards */}
      <div className="grid md:grid-cols-4 gap-4 mb-8">
        <InfoCard label="Variety" value={field.variety.charAt(0).toUpperCase() + field.variety.slice(1)} />
        <InfoCard label="Area" value={`${field.area.toFixed(2)} ha`} />
        <InfoCard label="Sown Date" value={new Date(field.sowDate).toLocaleDateString()} />
        <InfoCard 
          label="Days After Sowing" 
          value={Math.floor((Date.now() - new Date(field.sowDate).getTime()) / (1000 * 60 * 60 * 24)).toString()} 
        />
      </div>

      {/* Field Map */}
      <div className="mb-8">
        <FieldMapClient field={field} />
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-2 gap-8 mb-8">
        {/* Advisory Card with Forecast */}
        {forecastData && <AdvisoryCard forecast={forecastData} />}

        {/* Weather Forecast */}
        {weatherData && (
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">7-Day Weather Forecast</h2>
            <div className="space-y-3">
              {weatherData.daily.slice(0, 7).map((day: any, idx: number) => (
                <div key={idx} className="flex justify-between items-center py-2 border-b last:border-0">
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900">
                      {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <div className="text-gray-600">
                      {Math.round(day.temp_max)}° / {Math.round(day.temp_min)}°
                    </div>
                    <div className="text-blue-600 font-semibold">
                      {day.precipitation > 0 ? `${day.precipitation.toFixed(1)}mm` : '0mm'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Soil Health */}
        {soilData && (
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Soil Health</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <SoilMetric 
                  label="Nitrogen (N)" 
                  value={`${Math.round(soilData.fieldData.n)} kg/ha`}
                  status={soilData.interpretation.n}
                />
                <SoilMetric 
                  label="Phosphorus (P)" 
                  value={`${Math.round(soilData.fieldData.p)} kg/ha`}
                  status={soilData.interpretation.p}
                />
                <SoilMetric 
                  label="Potassium (K)" 
                  value={`${Math.round(soilData.fieldData.k)} kg/ha`}
                  status={soilData.interpretation.k}
                />
                <SoilMetric 
                  label="pH" 
                  value={soilData.fieldData.ph.toFixed(1)}
                  status={soilData.interpretation.ph}
                />
              </div>
              
              {soilData.recommendations && soilData.recommendations.length > 0 && (
                <div className="pt-4 border-t">
                  <div className="text-sm font-semibold text-gray-700 mb-2">Soil Recommendations:</div>
                  <ul className="space-y-1 text-sm text-gray-600">
                    {soilData.recommendations.map((rec: string, idx: number) => (
                      <li key={idx}>• {rec}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Sensor Chart */}
      <div className="mb-8">
        <SensorChart fieldId={id} />
      </div>

      {/* Government Schemes */}
      {governmentData && (
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">Government Schemes & Benefits</h2>
          <GovernmentCard data={governmentData} />
        </div>
      )}
    </div>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white p-4 rounded-lg shadow">
      <div className="text-sm text-gray-600">{label}</div>
      <div className="text-xl font-semibold text-gray-900 mt-1">{value}</div>
    </div>
  );
}

function SoilMetric({ label, value, status }: { label: string; value: string; status: string }) {
  const statusColor = status === 'High' || status === 'Neutral' ? 'text-green-600' :
                      status === 'Medium' ? 'text-yellow-600' : 'text-red-600';
  
  return (
    <div>
      <div className="text-sm text-gray-600">{label}</div>
      <div className="text-lg font-semibold text-gray-900">{value}</div>
      <div className={`text-xs font-semibold ${statusColor}`}>{status}</div>
    </div>
  );
}

