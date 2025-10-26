'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { login, setCurrentUser, getCurrentUser, User } from '@/lib/mockAuth';
import useSWR from 'swr';
import FieldCard from '@/components/farmer/FieldCard';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export default function FarmerDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [showLogin, setShowLogin] = useState(false);
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (currentUser && currentUser.role === 'farmer') {
      setUser(currentUser);
    } else {
      setShowLogin(true);
    }
  }, []);

  const { data, error: fetchError } = useSWR(
    user ? `/api/fields?userId=${user.id}` : null,
    fetcher
  );

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const loggedInUser = login(phone, 'farmer');
    
    if (loggedInUser) {
      setCurrentUser(loggedInUser);
      setUser(loggedInUser);
      setShowLogin(false);
      setError('');
    } else {
      setError('Invalid phone number or not a farmer account');
    }
  };

  if (showLogin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-green-50 to-white">
        <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
          <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">
            Farmer Login
          </h1>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-gray-700 mb-2">Phone Number</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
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
              className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition"
            >
              Login
            </button>
          </form>
          <div className="mt-6 text-sm text-gray-600">
            <p className="font-semibold mb-2">Test Credentials:</p>
            <ul className="space-y-1">
              <li>• 9876543210 (Ramesh Kumar)</li>
              <li>• 9876543211 (Priya Sharma)</li>
              <li>• 9876543212 (Suresh Patel)</li>
            </ul>
          </div>
          <div className="mt-4 text-center">
            <Link href="/" className="text-green-600 hover:underline">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const fields = data?.fields || [];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Fields</h1>
        <p className="text-gray-600 mt-2">Manage and monitor your agricultural fields</p>
      </div>

      {fetchError && (
        <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6">
          Failed to load fields. Please try again.
        </div>
      )}

      {fields.length === 0 ? (
        <div className="bg-white p-12 rounded-lg shadow text-center">
          <div className="text-6xl mb-4">🌾</div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">No Fields Yet</h2>
          <p className="text-gray-600 mb-6">Start by adding your first field to get insights</p>
          <button className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition">
            Add Your First Field
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {fields.map((field: any) => (
            <FieldCard key={field.id} field={field} />
          ))}
        </div>
      )}
    </div>
  );
}

