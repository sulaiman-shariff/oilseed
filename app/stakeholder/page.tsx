'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { login, setCurrentUser, getCurrentUser, User } from '@/lib/mockAuth';
import useSWR from 'swr';
import dynamic from 'next/dynamic';

const ZoneMap = dynamic(() => import('@/components/stakeholder/ZoneMap'), { ssr: false });
const MarketTrendsChart = dynamic(() => import('@/components/stakeholder/MarketTrendsChart'), { ssr: false });

const fetcher = (url: string) => fetch(url).then(r => r.json());

export default function StakeholderDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [showLogin, setShowLogin] = useState(false);
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [selectedZone, setSelectedZone] = useState('Jaipur');

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (currentUser && currentUser.role === 'stakeholder') {
      setUser(currentUser);
    } else {
      setShowLogin(true);
    }
  }, []);

  const { data: zoneData } = useSWR(
    user ? `/api/zones?zone=${selectedZone}` : null,
    fetcher
  );

  const { data: mustardData } = useSWR(
    user ? `/api/market?commodity=mustard&days=30` : null,
    fetcher
  );
  const { data: soybeanData } = useSWR(
    user ? `/api/market?commodity=soybean&days=30` : null,
    fetcher
  );
  const { data: groundnutData } = useSWR(
    user ? `/api/market?commodity=groundnut&days=30` : null,
    fetcher
  );

  const marketTrendsData = {
    mustard: mustardData?.prices || [],
    soybean: soybeanData?.prices || [],
    groundnut: groundnutData?.prices || []
  };

  // Get zone center coordinates
  const zoneCenters: Record<string, [number, number]> = {
    Jaipur: [26.9124, 75.7873],
    Bundi: [25.4305, 75.6499],
    Kota: [25.2138, 75.8648]
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const loggedInUser = login(phone, 'stakeholder');
    
    if (loggedInUser) {
      setCurrentUser(loggedInUser);
      setUser(loggedInUser);
      setShowLogin(false);
      setError('');
    } else {
      setError('Invalid phone number or not a stakeholder account');
    }
  };

  if (showLogin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-50 to-white">
        <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
          <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">
            Stakeholder Login
          </h1>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-gray-700 mb-2">Phone Number</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter your phone number"
              />
            </div>
            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
            >
              Login
            </button>
          </form>
          <div className="mt-6 text-sm text-gray-600">
            <p className="font-semibold mb-2">Test Credentials:</p>
            <ul className="space-y-1">
              <li>• 9999999999 (Dr. Anjali Verma)</li>
              <li>• 9999999998 (Rajesh Singh)</li>
            </ul>
          </div>
          <div className="mt-4 text-center">
            <Link href="/" className="text-blue-600 hover:underline">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const zones = ['Jaipur', 'Bundi', 'Kota'];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Zone Analysis Dashboard</h1>
        <p className="text-gray-600 mt-2">Monitor agricultural performance across regions</p>
      </div>

      {/* Zone Selector */}
      <div className="mb-6">
        <label className="block text-sm font-semibold text-gray-700 mb-2">Select Zone:</label>
        <div className="flex gap-3">
          {zones.map(zone => (
            <button
              key={zone}
              onClick={() => setSelectedZone(zone)}
              className={`px-6 py-2 rounded-lg font-semibold transition ${
                selectedZone === zone
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {zone}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Grid */}
      {zoneData && (
        <>
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <StatCard
              title="Total Fields"
              value={zoneData.totalFields.toString()}
              icon="🌾"
              color="blue"
            />
            <StatCard
              title="Total Area"
              value={`${zoneData.totalArea} ha`}
              icon="📏"
              color="green"
            />
            <StatCard
              title="Avg Predicted Yield"
              value={`${zoneData.avgYield} kg/ha`}
              icon="📊"
              color="purple"
            />
            <StatCard
              title="Healthy Fields"
              value={`${zoneData.healthDistribution.good}/${zoneData.totalFields}`}
              icon="✅"
              color="green"
            />
          </div>

          {/* Health Distribution */}
          <div className="grid lg:grid-cols-2 gap-8 mb-8">
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Health Distribution</h2>
              <div className="space-y-4">
                <HealthBar
                  label="Good"
                  count={zoneData.healthDistribution.good}
                  total={zoneData.totalFields}
                  color="green"
                />
                <HealthBar
                  label="Moderate"
                  count={zoneData.healthDistribution.moderate}
                  total={zoneData.totalFields}
                  color="yellow"
                />
                <HealthBar
                  label="Poor"
                  count={zoneData.healthDistribution.poor}
                  total={zoneData.totalFields}
                  color="red"
                />
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Top Commodities by Area</h2>
              <div className="space-y-3">
                {zoneData.topCommodities.map((commodity: any, idx: number) => (
                  <div key={idx} className="flex justify-between items-center py-2 border-b last:border-0">
                    <span className="font-semibold text-gray-900 capitalize">{commodity.commodity}</span>
                    <span className="text-gray-600">{commodity.area} ha</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Zone Map */}
          {zoneData && zoneData.fields.length > 0 && (
            <div className="mb-8">
              <ZoneMap 
                fields={zoneData.fields} 
                center={zoneCenters[selectedZone]}
              />
            </div>
          )}

          {/* Market Trends */}
          {marketTrendsData.mustard.length > 0 && (
            <div className="mb-8">
              <MarketTrendsChart data={marketTrendsData} />
            </div>
          )}

          {/* Fields Table */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Fields in {selectedZone}</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Field Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Variety
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Area (ha)
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Predicted Yield
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Health
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {zoneData.fields.slice(0, 10).map((field: any) => (
                    <tr key={field.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {field.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 capitalize">
                        {field.variety}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {field.area.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {field.predictedYield} kg/ha
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          field.health === 'good' ? 'bg-green-100 text-green-800' :
                          field.health === 'moderate' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {field.health}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({ title, value, icon, color }: { title: string; value: string; icon: string; color: string }) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    yellow: 'bg-yellow-50 text-yellow-600'
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
        </div>
        <div className={`text-3xl ${colorClasses[color as keyof typeof colorClasses]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

function HealthBar({ label, count, total, color }: { label: string; count: number; total: number; color: string }) {
  const percentage = total > 0 ? (count / total) * 100 : 0;
  const colorClasses = {
    green: 'bg-green-600',
    yellow: 'bg-yellow-600',
    red: 'bg-red-600'
  };

  return (
    <div>
      <div className="flex justify-between text-sm mb-2">
        <span className="font-semibold text-gray-900">{label}</span>
        <span className="text-gray-600">{count} fields ({percentage.toFixed(0)}%)</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-3">
        <div
          className={`h-3 rounded-full ${colorClasses[color as keyof typeof colorClasses]}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

