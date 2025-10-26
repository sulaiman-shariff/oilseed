'use client';

import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export default function ImpactMetricsPage() {
  const { data: testimonials } = useSWR('/api/testimonials', async () => {
    const response = await fetch('/data/testimonials.json');
    return response.json();
  });

  // Mock platform metrics
  const platformMetrics = {
    totalFarmers: 1247,
    totalArea: 8943,
    avgYieldImprovement: 35.2,
    totalRevenueImpact: 12450000,
    adoptionRate: 78
  };

  const successRates = [
    { type: 'Irrigation Advisory', rate: 85, farmers: 456 },
    { type: 'Fertilizer Recommendations', rate: 78, farmers: 523 },
    { type: 'Pest Management', rate: 72, farmers: 389 },
    { type: 'Market Timing', rate: 81, farmers: 412 }
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Impact Metrics</h1>
        <p className="text-gray-600 mt-2">Platform performance and farmer success stories</p>
      </div>

      {/* Platform Metrics */}
      <div className="grid md:grid-cols-5 gap-6 mb-8">
        <MetricCard
          title="Total Farmers"
          value={platformMetrics.totalFarmers.toLocaleString()}
          icon="👨‍🌾"
          trend="+12%"
        />
        <MetricCard
          title="Total Area"
          value={`${platformMetrics.totalArea.toLocaleString()} ha`}
          icon="🌾"
          trend="+8%"
        />
        <MetricCard
          title="Avg Yield Improvement"
          value={`${platformMetrics.avgYieldImprovement}%`}
          icon="📈"
          trend="+3%"
        />
        <MetricCard
          title="Revenue Impact"
          value={`₹${(platformMetrics.totalRevenueImpact / 10000000).toFixed(1)}Cr`}
          icon="💰"
          trend="+15%"
        />
        <MetricCard
          title="Adoption Rate"
          value={`${platformMetrics.adoptionRate}%`}
          icon="✅"
          trend="+5%"
        />
      </div>

      {/* Success Rates */}
      <div className="bg-white p-6 rounded-lg shadow mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Success Rate by Advisory Type</h2>
        <div className="space-y-4">
          {successRates.map((item, idx) => (
            <div key={idx}>
              <div className="flex justify-between text-sm mb-2">
                <span className="font-semibold text-gray-900">{item.type}</span>
                <span className="text-gray-600">{item.rate}% success ({item.farmers} farmers)</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-blue-600 h-3 rounded-full"
                  style={{ width: `${item.rate}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Success Stories */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Farmer Success Stories</h2>
        <div className="grid md:grid-cols-2 gap-6">
          {testimonials?.slice(0, 6).map((story: any) => (
            <SuccessStoryCard key={story.id} story={story} />
          ))}
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon, trend }: { title: string; value: string; icon: string; trend: string }) {
  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <div className="text-3xl mb-2">{icon}</div>
      <div className="text-sm text-gray-600">{title}</div>
      <div className="text-2xl font-bold text-gray-900 mt-1">{value}</div>
      <div className="text-sm text-green-600 font-semibold mt-1">{trend}</div>
    </div>
  );
}

function SuccessStoryCard({ story }: { story: any }) {
  return (
    <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{story.farmerName}</h3>
          <p className="text-sm text-gray-600">{story.location}</p>
        </div>
        <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">
          +{story.improvement}%
        </div>
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Crop:</span>
          <span className="font-semibold text-gray-900">{story.crop}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Before:</span>
          <span className="font-semibold text-gray-900">{story.beforeYield} kg/ha</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">After:</span>
          <span className="font-semibold text-green-600">{story.afterYield} kg/ha</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Revenue Gain:</span>
          <span className="font-semibold text-green-600">₹{story.revenueGain.toLocaleString()}</span>
        </div>
      </div>

      <div className="pt-4 border-t border-gray-200">
        <p className="text-sm text-gray-600 mb-2">
          <span className="font-semibold">Advisory:</span> {story.advisory}
        </p>
        <p className="text-sm italic text-gray-700">"{story.testimonial}"</p>
      </div>
    </div>
  );
}

