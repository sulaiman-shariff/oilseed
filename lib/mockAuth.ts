export interface User {
  id: string;
  phone: string;
  name: string;
  role: 'farmer' | 'stakeholder';
  language: string;
}

// Hardcoded test credentials
const MOCK_USERS: Record<string, User> = {
  '9876543210': {
    id: '1',
    phone: '9876543210',
    name: 'Ramesh Kumar',
    role: 'farmer',
    language: 'hi'
  },
  '9876543211': {
    id: '2',
    phone: '9876543211',
    name: 'Priya Sharma',
    role: 'farmer',
    language: 'hi'
  },
  '9876543212': {
    id: '3',
    phone: '9876543212',
    name: 'Suresh Patel',
    role: 'farmer',
    language: 'gu'
  },
  '9999999999': {
    id: '4',
    phone: '9999999999',
    name: 'Dr. Anjali Verma',
    role: 'stakeholder',
    language: 'en'
  },
  '9999999998': {
    id: '5',
    phone: '9999999998',
    name: 'Rajesh Singh',
    role: 'stakeholder',
    language: 'en'
  }
};

export function login(phone: string, role: 'farmer' | 'stakeholder'): User | null {
  const user = MOCK_USERS[phone];
  
  if (!user) {
    return null;
  }
  
  if (user.role !== role) {
    return null;
  }
  
  return user;
}

export function getCurrentUser(): User | null {
  if (typeof window === 'undefined') return null;
  
  const userStr = localStorage.getItem('currentUser');
  if (!userStr) return null;
  
  try {
    return JSON.parse(userStr) as User;
  } catch {
    return null;
  }
}

export function setCurrentUser(user: User): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('currentUser', JSON.stringify(user));
}

export function logout(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('currentUser');
}

export function getMockUsers() {
  return MOCK_USERS;
}

