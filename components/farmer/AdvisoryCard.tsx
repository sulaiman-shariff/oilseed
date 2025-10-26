interface AdvisoryCardProps {
  forecast: {
    predictedYieldKgPerHa: number;
    potentialYieldKgPerHa: number;
    percentOfPotential: number;
    confidence: 'high' | 'medium' | 'low';
    confidenceInterval: { lower: number; upper: number };
    factors: { ndvi: number; soil: number; weather: number };
    growthStage: string;
    recommendations: Array<{
      action: string;
      reason: string;
      priority: 'high' | 'medium' | 'low';
    }>;
  };
}

export default function AdvisoryCard({ forecast }: AdvisoryCardProps) {
  const confidenceColor = 
    forecast.confidence === 'high' ? 'bg-green-100 text-green-800' :
    forecast.confidence === 'medium' ? 'bg-yellow-100 text-yellow-800' :
    'bg-red-100 text-red-800';

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">Yield Forecast & Advisory</h2>
      
      <div className="space-y-4">
        {/* Yield Prediction */}
        <div>
          <div className="text-3xl font-bold text-green-600">
            {forecast.predictedYieldKgPerHa} kg/ha
          </div>
          <div className="text-sm text-gray-600">
            {forecast.percentOfPotential}% of potential yield ({forecast.potentialYieldKgPerHa} kg/ha)
          </div>
          <div className="text-xs text-gray-500 mt-1">
            Range: {forecast.confidenceInterval.lower} - {forecast.confidenceInterval.upper} kg/ha
          </div>
          <div className="mt-2">
            <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${confidenceColor}`}>
              {forecast.confidence.toUpperCase()} Confidence
            </span>
          </div>
        </div>

        {/* Contributing Factors */}
        <div className="pt-4 border-t">
          <div className="text-sm font-semibold text-gray-700 mb-2">Contributing Factors:</div>
          <div className="space-y-2">
            <FactorBar label="NDVI Score" value={forecast.factors.ndvi} />
            <FactorBar label="Soil Health" value={forecast.factors.soil} />
            <FactorBar label="Weather" value={forecast.factors.weather} />
          </div>
        </div>

        {/* Growth Stage */}
        <div className="pt-4 border-t">
          <div className="text-sm font-semibold text-gray-700 mb-2">Growth Stage:</div>
          <div className="text-lg capitalize">{forecast.growthStage}</div>
        </div>

        {/* Recommendations */}
        <div className="pt-4 border-t">
          <div className="text-sm font-semibold text-gray-700 mb-3">Priority Actions:</div>
          <div className="space-y-3">
            {forecast.recommendations.map((rec, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-lg border-l-4 ${
                  rec.priority === 'high' ? 'bg-red-50 border-red-500' :
                  rec.priority === 'medium' ? 'bg-yellow-50 border-yellow-500' :
                  'bg-blue-50 border-blue-500'
                }`}
              >
                <div className="font-semibold text-gray-900">{rec.action}</div>
                <div className="text-sm text-gray-600 mt-1">{rec.reason}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function FactorBar({ label, value }: { label: string; value: number }) {
  const percentage = Math.round(value * 100);
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-600">{label}</span>
        <span className="font-semibold text-gray-900">{percentage}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className="bg-green-600 h-2 rounded-full transition-all"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

