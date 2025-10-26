interface GovernmentCardProps {
  data: {
    pmKisan: {
      status: string;
      nextPayment: string;
      totalReceived: string;
      lastPayment?: string;
    };
    soilHealthCard: {
      lastUpdated: string;
      downloadUrl: string;
      nextTest: string;
      status: string;
    };
    enrolledSchemes: Array<{
      id: string;
      name: string;
      status: string;
      premium?: string;
      coverage?: string;
      subsidy?: string;
      description?: string;
    }>;
    subsidies: {
      seeds: { eligible: boolean; amount: string; description: string };
      fertilizer: { eligible: boolean; amount: string; description: string };
      equipment: { eligible: boolean; amount: string; description: string };
    };
    dbtHistory: Array<{
      date: string;
      scheme: string;
      amount: number;
      status: string;
      utr: string;
    }>;
  };
}

export default function GovernmentCard({ data }: GovernmentCardProps) {
  return (
    <div className="space-y-6">
      {/* PM-KISAN Status */}
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex items-center gap-3 mb-4">
          <div className="text-3xl">🏛️</div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">PM-KISAN Status</h3>
            <span className="inline-block px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded">
              {data.pmKisan.status}
            </span>
          </div>
        </div>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Next Payment:</span>
            <span className="font-semibold text-gray-900">{data.pmKisan.nextPayment}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Total Received:</span>
            <span className="font-semibold text-green-600">{data.pmKisan.totalReceived}</span>
          </div>
          {data.pmKisan.lastPayment && (
            <div className="flex justify-between">
              <span className="text-gray-600">Last Payment:</span>
              <span className="font-semibold text-gray-900">{data.pmKisan.lastPayment}</span>
            </div>
          )}
        </div>
      </div>

      {/* Soil Health Card */}
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex items-center gap-3 mb-4">
          <div className="text-3xl">🌱</div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Soil Health Card</h3>
            <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded">
              {data.soilHealthCard.status}
            </span>
          </div>
        </div>
        <div className="space-y-2 text-sm mb-4">
          <div className="flex justify-between">
            <span className="text-gray-600">Last Updated:</span>
            <span className="font-semibold text-gray-900">{data.soilHealthCard.lastUpdated}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Next Test Due:</span>
            <span className="font-semibold text-gray-900">{data.soilHealthCard.nextTest}</span>
          </div>
        </div>
        <button className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition">
          Download Soil Health Card
        </button>
      </div>

      {/* Enrolled Schemes */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Enrolled Schemes</h3>
        <div className="space-y-3">
          {data.enrolledSchemes.map((scheme) => (
            <div key={scheme.id} className="p-4 bg-gray-50 rounded-lg">
              <div className="flex justify-between items-start mb-2">
                <div className="font-semibold text-gray-900 text-sm">{scheme.name}</div>
                <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded">
                  {scheme.status}
                </span>
              </div>
              {scheme.description && (
                <div className="text-xs text-gray-600 mb-2">{scheme.description}</div>
              )}
              <div className="grid grid-cols-2 gap-2 text-xs">
                {scheme.premium && (
                  <div>
                    <span className="text-gray-600">Premium:</span>
                    <span className="font-semibold text-gray-900 ml-1">{scheme.premium}</span>
                  </div>
                )}
                {scheme.coverage && (
                  <div>
                    <span className="text-gray-600">Coverage:</span>
                    <span className="font-semibold text-gray-900 ml-1">{scheme.coverage}</span>
                  </div>
                )}
                {scheme.subsidy && (
                  <div>
                    <span className="text-gray-600">Subsidy:</span>
                    <span className="font-semibold text-gray-900 ml-1">{scheme.subsidy}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Available Subsidies */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Available Subsidies</h3>
        <div className="space-y-3">
          {Object.entries(data.subsidies).map(([key, subsidy]) => (
            <div key={key} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <div>
                <div className="font-semibold text-gray-900 capitalize">{key}</div>
                <div className="text-xs text-gray-600">{subsidy.description}</div>
              </div>
              {subsidy.eligible ? (
                <div className="text-green-600 font-bold">{subsidy.amount}</div>
              ) : (
                <div className="text-gray-400 text-sm">Not Eligible</div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* DBT History */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment History (DBT)</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2 text-gray-600">Date</th>
                <th className="text-left py-2 text-gray-600">Scheme</th>
                <th className="text-right py-2 text-gray-600">Amount</th>
                <th className="text-center py-2 text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.dbtHistory.map((payment, idx) => (
                <tr key={idx} className="border-b last:border-0">
                  <td className="py-2 text-gray-900">{new Date(payment.date).toLocaleDateString()}</td>
                  <td className="py-2 text-gray-900">{payment.scheme}</td>
                  <td className="py-2 text-right font-semibold text-green-600">₹{payment.amount.toLocaleString()}</td>
                  <td className="py-2 text-center">
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded">
                      {payment.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

