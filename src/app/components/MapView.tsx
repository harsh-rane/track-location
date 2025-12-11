'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import type { LatLngExpression } from 'leaflet';

const MapContainer = dynamic(
  () => import('react-leaflet').then(m => m.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import('react-leaflet').then(m => m.TileLayer),
  { ssr: false }
);
const Marker = dynamic(
  () => import('react-leaflet').then(m => m.Marker),
  { ssr: false }
);
const Popup = dynamic(
  () => import('react-leaflet').then(m => m.Popup),
  { ssr: false }
);
import { useMap } from 'react-leaflet';

interface Props {
  coords: { lat: number; lon: number } | null;
}

export default function MapView({ coords }: Props) {
  const [center, setCenter] = useState<LatLngExpression>([18.5204, 73.8567]);
  const [zoom, setZoom] = useState(5);

  useEffect(() => {
    if (coords) {
      setCenter([coords.lat, coords.lon]);
      setZoom(15);
    }
  }, [coords]);

  const ChangeView = ({ coords }: { coords: { lat: number; lon: number } | null }) => {
    const map = useMap();

    useEffect(() => {
      if (!coords) return;
      map.flyTo(
        [coords.lat, coords.lon],
        16,                
        {
          animate: true,
          duration: 1.5
        }
      );
    }, [coords]);

    return null;
  };

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ width: '100%', height: '100%' }}
        scrollWheelZoom
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {coords && <ChangeView coords={coords} />}
        {coords && (
          <Marker position={[coords.lat, coords.lon]}>
            <Popup>
              Lat: {coords.lat.toFixed(6)}, Lon: {coords.lon.toFixed(6)}
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}
