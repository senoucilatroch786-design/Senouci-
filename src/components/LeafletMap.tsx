import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface Facility {
  id: string;
  name: string;
  type: "hospital" | "clinic" | "pharmacy" | "urgent_care";
  address: string;
  distance: string;
  rating: number;
  phone?: string;
  hours?: string;
  lat: number;
  lng: number;
  // Optional Arabic fields
  nameAr?: string;
  addressAr?: string;
  hoursAr?: string;
  isOpen?: boolean;
}

interface LeafletMapProps {
  userLocation: [number, number];
  facilities: Facility[];
  onFacilityClick: (facility: Facility) => void;
}

// Custom marker icon
const createCustomIcon = (type: Facility["type"]) => {
  const colors = {
    hospital: "hsl(var(--destructive))",
    clinic: "hsl(var(--primary))",
    pharmacy: "hsl(var(--accent))",
    urgent_care: "hsl(var(--warning))",
  };

  return L.divIcon({
    className: "custom-marker",
    html: `
      <div style="
        background-color: ${colors[type]};
        width: 36px;
        height: 36px;
        border-radius: 50%;
        border: 3px solid hsl(var(--background));
        box-shadow: 0 2px 10px rgba(0,0,0,0.2);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="hsl(var(--primary-foreground))" stroke-width="2">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
          <circle cx="12" cy="10" r="3"/>
        </svg>
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36],
  });
};

// User location marker
const userIcon = L.divIcon({
  className: "user-marker",
  html: `
    <div style="
      width: 20px;
      height: 20px;
      background-color: hsl(var(--primary));
      border: 3px solid hsl(var(--background));
      border-radius: 50%;
      box-shadow: 0 0 0 8px hsl(var(--primary) / 0.2), 0 2px 10px rgba(0,0,0,0.2);
    "></div>
  `,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

function MapController({ center }: { center: [number, number] }) {
  const map = useMap();
  
  useEffect(() => {
    map.setView(center, 14);
  }, [center, map]);
  
  return null;
}

function LeafletMap({ userLocation, facilities, onFacilityClick }: LeafletMapProps) {
  return (
    <MapContainer
      center={userLocation}
      zoom={14}
      className="h-full w-full"
      zoomControl={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapController center={userLocation} />
      
      {/* User location marker */}
      <Marker position={userLocation} icon={userIcon}>
        <Popup>
          <div className="text-center p-1">
            <strong>Your Location</strong>
          </div>
        </Popup>
      </Marker>

      {/* Facility markers */}
      {facilities.map((facility) => (
        <Marker
          key={facility.id}
          position={[facility.lat, facility.lng]}
          icon={createCustomIcon(facility.type)}
          eventHandlers={{
            click: () => onFacilityClick(facility),
          }}
        >
          <Popup>
            <div className="p-1">
              <strong>{facility.name}</strong>
              <br />
              <span className="text-xs text-muted-foreground">{facility.address}</span>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}

export default LeafletMap;
