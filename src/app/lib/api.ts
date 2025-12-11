const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000/api';

export interface AddressFields {
  displayName: string;
  houseNumber?: string;
  road?: string;
  suburb?: string;
  city?: string;
  state?: string;
  postcode?: string;
  country?: string;
}

export async function geocodeAddress(query: string): Promise<{
  lat: number;
  lon: number;
  address: AddressFields;
  source: 'api' | 'semantic-cache';
}> {
  const res = await fetch(`${API_BASE_URL}/geocode`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query })
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Failed to geocode');
  }

  return res.json();
}

export async function suggestAddresses(query: string): Promise<{ displayName: string; lat: number; lon: number }[]> {
  const url = new URL(`${API_BASE_URL}/suggest`);
  url.searchParams.set('q', query);

  const res = await fetch(url.toString());
  if (!res.ok) return [];
  return res.json();
}
