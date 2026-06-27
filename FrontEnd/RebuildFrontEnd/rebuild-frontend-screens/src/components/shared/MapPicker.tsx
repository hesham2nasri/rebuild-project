import { useEffect } from "react";
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import { LocateFixed } from "lucide-react";

type Props = {
  latitude?: number | null;
  longitude?: number | null;
  onChange: (lat: number, lng: number) => void;
  onCityDetected?: (cityName: string) => void;
};

const markerIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

async function detectCity(lat: number, lng: number) {
  const res = await fetch(
    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=ar`,
  );

  const data = await res.json();
  const address = data?.address || {};

  return (
    address.city ||
    address.town ||
    address.village ||
    address.state ||
    address.county ||
    ""
  );
}

function Recenter({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();

  useEffect(() => {
    map.setView([lat, lng], map.getZoom());
  }, [lat, lng, map]);

  return null;
}

function ClickHandler({
  onChange,
  onCityDetected,
}: {
  onChange: (lat: number, lng: number) => void;
  onCityDetected?: (cityName: string) => void;
}) {
  useMapEvents({
    async click(e) {
      const lat = e.latlng.lat;
      const lng = e.latlng.lng;

      onChange(lat, lng);

      try {
        const city = await detectCity(lat, lng);
        if (city) onCityDetected?.(city);
      } catch {
        console.log("City detection failed");
      }
    },
  });

  return null;
}

export default function MapPicker({
  latitude,
  longitude,
  onChange,
  onCityDetected,
}: Props) {
  const lat = latitude ?? 31.9539;
  const lng = longitude ?? 35.9106;

  function useCurrentLocation() {
    navigator.geolocation?.getCurrentPosition(async (position) => {
      const newLat = position.coords.latitude;
      const newLng = position.coords.longitude;

      onChange(newLat, newLng);

      try {
        const city = await detectCity(newLat, newLng);
        if (city) onCityDetected?.(city);
      } catch {
        console.log("City detection failed");
      }
    });
  }

  return (
    <div className="space-y-3">
      <div className="h-80 overflow-hidden rounded-3xl border border-slate-200">
        <MapContainer center={[lat, lng]} zoom={13} className="h-full w-full">
          <TileLayer
            attribution="&copy; OpenStreetMap"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <Recenter lat={lat} lng={lng} />

          <ClickHandler onChange={onChange} onCityDetected={onCityDetected} />

          <Marker position={[lat, lng]} icon={markerIcon} />
        </MapContainer>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={useCurrentLocation}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-teal-600 px-5 py-3 font-bold text-white hover:bg-teal-700"
        >
          <LocateFixed size={18} />
          استخدم موقعي الحالي
        </button>

        <p className="text-sm text-slate-500">
          خط العرض: {lat.toFixed(6)} | خط الطول: {lng.toFixed(6)}
        </p>
      </div>
    </div>
  );
}
