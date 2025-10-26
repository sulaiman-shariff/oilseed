import Link from 'next/link';

interface FieldCardProps {
  field: {
    id: string;
    name: string;
    variety: string;
    sowDate: string;
    area: number;
    district: string;
    state: string;
  };
}

export default function FieldCard({ field }: FieldCardProps) {
  // Mock health calculation
  const healthScore = 70 + Math.random() * 25;
  const health = healthScore > 85 ? 'good' : healthScore > 70 ? 'moderate' : 'poor';
  const healthColor = health === 'good' ? 'text-green-600' : health === 'moderate' ? 'text-yellow-600' : 'text-red-600';
  const healthBg = health === 'good' ? 'bg-green-50' : health === 'moderate' ? 'bg-yellow-50' : 'bg-red-50';

  return (
    <Link href={`/farmer/fields/${field.id}`}>
      <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition cursor-pointer">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">{field.name}</h3>
            <p className="text-gray-600 text-sm">{field.district}, {field.state}</p>
          </div>
          <div className={`px-3 py-1 rounded-full text-sm font-semibold ${healthBg} ${healthColor}`}>
            {health.charAt(0).toUpperCase() + health.slice(1)}
          </div>
        </div>
        
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Variety:</span>
            <span className="font-semibold text-gray-900 capitalize">{field.variety}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Area:</span>
            <span className="font-semibold text-gray-900">{field.area.toFixed(2)} ha</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Sown:</span>
            <span className="font-semibold text-gray-900">{new Date(field.sowDate).toLocaleDateString()}</span>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-200">
          <span className="text-green-600 font-semibold text-sm hover:underline">
            View Details →
          </span>
        </div>
      </div>
    </Link>
  );
}

