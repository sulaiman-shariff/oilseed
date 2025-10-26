import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <span className="text-2xl font-bold text-green-600">🌾 Oilseed Advisor</span>
            </div>
            <nav className="flex gap-4">
              <Link href="/farmer" className="text-gray-600 hover:text-green-600">
                Farmer Login
              </Link>
              <Link href="/stakeholder" className="text-gray-600 hover:text-green-600">
                Stakeholder Login
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Smart Agriculture Advisory Platform
          </h1>
          <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto">
            Empowering oilseed farmers with AI-powered insights, real-time monitoring,
            satellite imagery, and market intelligence to maximize yields and profits.
          </p>
          
          <div className="flex justify-center gap-6">
            <Link
              href="/farmer"
              className="bg-green-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-green-700 transition"
            >
              Login as Farmer
            </Link>
            <Link
              href="/stakeholder"
              className="bg-blue-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-700 transition"
            >
              Login as Stakeholder
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
          Platform Features
        </h2>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <FeatureCard
            icon="🌤️"
            title="Weather Forecasts"
            description="7-day weather predictions with rainfall, temperature, and humidity data"
          />
          <FeatureCard
            icon="🛰️"
            title="Satellite Imagery"
            description="Real-time Sentinel-2 satellite images and NDVI analysis for crop health"
          />
          <FeatureCard
            icon="🌱"
            title="Soil Health"
            description="Soil testing data with NPK levels and fertilizer recommendations"
          />
          <FeatureCard
            icon="📊"
            title="Yield Forecasting"
            description="AI-powered yield predictions with confidence intervals and advisories"
          />
          <FeatureCard
            icon="💰"
            title="Market Prices"
            description="Real-time mandi prices with 30-day forecasts and selling recommendations"
          />
          <FeatureCard
            icon="📡"
            title="Sensor Monitoring"
            description="Real-time soil moisture and temperature monitoring"
          />
          <FeatureCard
            icon="🏛️"
            title="Government Schemes"
            description="PM-KISAN, PMFBY, and other agricultural schemes information"
          />
          <FeatureCard
            icon="🌍"
            title="Multilingual"
            description="Available in Hindi, English, Marathi, Gujarati, and Punjabi"
          />
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-green-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            How It Works
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <StepCard
              number="1"
              title="Register Your Fields"
              description="Add your fields with location, crop variety, and sowing date"
            />
            <StepCard
              number="2"
              title="Get Insights"
              description="Receive real-time weather, satellite, and soil health data"
            />
            <StepCard
              number="3"
              title="Take Action"
              description="Follow AI-powered recommendations to maximize your yield"
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-6">
          Ready to Transform Your Farming?
        </h2>
        <p className="text-xl text-gray-600 mb-8">
          Join thousands of farmers already using Oilseed Advisor
        </p>
        <Link
          href="/farmer"
          className="bg-green-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-green-700 transition inline-block"
        >
          Get Started Now
        </Link>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p>&copy; 2024 Oilseed Advisor. All rights reserved.</p>
          <p className="text-gray-400 mt-2">
            Empowering farmers with technology for sustainable agriculture
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition">
      <div className="text-4xl mb-4">{icon}</div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}

function StepCard({ number, title, description }: { number: string; title: string; description: string }) {
  return (
    <div className="text-center">
      <div className="inline-flex items-center justify-center w-16 h-16 bg-green-600 text-white rounded-full text-2xl font-bold mb-4">
        {number}
      </div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}
