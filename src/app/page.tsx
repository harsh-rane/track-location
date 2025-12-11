'use client';

import { useEffect, useState } from 'react';
import AddressForm from '@/app/components/AddressForm';
import MapView from '@/app/components/MapView';
import { geocodeAddress, suggestAddresses } from '@/app/lib/api';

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

export default function Home() {
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [address, setAddress] = useState<AddressFields | null>(null);
  const [geoDenied, setGeoDenied] = useState(false);
  const [loadingGeo, setLoadingGeo] = useState(true);

  useEffect(() => {
    if (!navigator.geolocation) {
      setGeoDenied(true);
      setLoadingGeo(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      pos => {
        setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        setLoadingGeo(false);
      },
      () => {
        setGeoDenied(true);
        setLoadingGeo(false);
      },
      { enableHighAccuracy: true, timeout: 5000 }
    );
  }, []);

  const handleAddressSelected = (lat: number, lon: number, addr: AddressFields) => {
    setCoords({ lat, lon });
    setAddress(addr);
  };

  const handleSearch = async (query: string) => {
    try {
      const result = await geocodeAddress(query);
      setCoords({ lat: result.lat, lon: result.lon });
      let updatedResult = { ...result, address: { 
        displayName: result.address.displayName,
        road: result.address.road,
        suburb: result.address.suburb,
        city: result.address.city,
        state: result.address.state,
        postcode: result.address.postcode
       } };
      setAddress(updatedResult.address);
    } catch (e: any) {
      console.log(e.message, "error in get address");
    }
  };

  const handleClear = () => {
    setCoords(null);
    setAddress(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <header style={{ padding: '12px 16px', borderBottom: '1px solid #eee', zIndex: 1000 }} className='bg-black'>
        <h1 className='text-center text-white '>Location Finder – Maharashtra, India</h1>
      </header>

      <main style={{ flex: 1, position: 'relative', minHeight: 0 }}>
        <MapView coords={coords} />

        <section
          style={{
            position: 'absolute',
            top: 16,
            left: 16,
            width: 360,
            maxWidth: '90vw',
            maxHeight: 'calc(100% - 32px)',
            overflowY: 'auto',
            background: 'rgba(255,255,255,0.96)',
            borderRadius: 16,
            boxShadow: '0 12px 35px rgba(0,0,0,0.18)',
            padding: 16,
            backdropFilter: 'blur(3px)',
            zIndex: 1500
          }}
        >
          {loadingGeo ? (
            <p>Attempting to get your current location…</p>
          ) : geoDenied ? (
            <p className=' text-red-700'>
              Geolocation permission denied. Please enter address manually.
            </p>
          ) : (
            <p className=' text-green-700'>
              Geolocation allowed. You can still search or refine address manually.
            </p>
          )}

          <AddressForm onSearch={handleSearch} onSelectSuggestion={handleAddressSelected} onClear={() => handleClear()} />

          <div style={{ marginTop: 16 }}>
            <h3 style={{ margin: '0 0 8px' }}>Address Details</h3>
            {address ? (
              <div style={{ fontSize: 13, lineHeight: 1.4 }}>
                <div><strong>Place Name:</strong> {address.displayName}</div>
                {address.houseNumber && <div><strong>House #</strong> {address.houseNumber}</div>}
                {address.road && <div><strong>Road:</strong> {address.road}</div>}
                {address.suburb && <div><strong>Suburb:</strong> {address.suburb}</div>}
                {address.city && <div><strong>City:</strong> {address.city}</div>}
                {address.state && <div><strong>State:</strong> {address.state}</div>}
                {address.postcode && <div><strong>Pincode:</strong> {address.postcode}</div>}
                {address.country && <div><strong>Country:</strong> {address.country}</div>}
              </div>
            ) : (
              <p style={{ fontSize: 13 }}>Search an address to see its details.</p>
            )}
          </div>

        </section>
      </main>
    </div>
  );
}
