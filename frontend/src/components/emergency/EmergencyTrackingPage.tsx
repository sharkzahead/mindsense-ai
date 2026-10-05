import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Clock, MapPin, ShieldAlert } from "lucide-react";

import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";

import L from "leaflet";

import "leaflet/dist/leaflet.css";

import api from "@/services/api/api";

interface TrackingLocation {
  active: boolean;
  latitude: number | null;
  longitude: number | null;
  expires_at: string;
  updated_at: string | null;
}

const markerIcon = L.icon({
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function MapController({
  latitude,
  longitude,
}: {
  latitude: number;
  longitude: number;
}) {
  const map = useMap();

  useEffect(() => {
    map.setView([latitude, longitude], 16);
  }, [map, latitude, longitude]);

  return null;
}

export default function EmergencyTrackingPage() {
  const { token } = useParams<{ token: string }>();

  const [location, setLocation] =
    useState<TrackingLocation | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) {
      setError("Invalid tracking link.");
      setLoading(false);
      return;
    }

    let intervalId: number | undefined;

    const loadLocation = async () => {
      try {
        const response =
          await api.get<TrackingLocation>(
            `/emergency-location/${token}`
          );

        setLocation(response.data);
        setError("");
        setLoading(false);

        if (!response.data.active && intervalId) {
          window.clearInterval(intervalId);
        }
      } catch (error) {
        console.error(error);

        setError(
          "This tracking link is invalid or has expired."
        );

        setLoading(false);

        if (intervalId) {
          window.clearInterval(intervalId);
        }
      }
    };

    loadLocation();

    intervalId = window.setInterval(
      loadLocation,
      5000
    );

    return () => {
      if (intervalId) {
        window.clearInterval(intervalId);
      }
    };
  }, [token]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <div className="text-center">
          <MapPin className="mx-auto mb-4 h-10 w-10 animate-pulse" />

          <p>Loading location...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-white">
        <div className="max-w-md text-center">
          <ShieldAlert className="mx-auto mb-4 h-12 w-12 text-red-400" />

          <h1 className="text-2xl font-bold">
            Location Unavailable
          </h1>

          <p className="mt-3 text-slate-400">
            {error}
          </p>
        </div>
      </div>
    );
  }

  const hasLocation =
    location?.latitude !== null &&
    location?.latitude !== undefined &&
    location?.longitude !== null &&
    location?.longitude !== undefined;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800 bg-slate-900 px-6 py-5">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-red-600/20 p-2">
              <MapPin className="h-6 w-6 text-red-400" />
            </div>

            <div>
              <h1 className="text-xl font-bold">
                MindSense AI Emergency Location
              </h1>

              <p className="text-sm text-slate-400">
                Temporary location sharing
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {!location?.active && (
          <div className="mb-6 rounded-xl border border-amber-800 bg-amber-950/40 p-4 text-amber-300">
            Location sharing has ended or the
            tracking session has expired.
          </div>
        )}

        {location?.active && (
          <div className="mb-6 rounded-xl border border-green-800 bg-green-950/40 p-4 text-green-300">
            <div className="font-medium">
              Live location sharing is active
            </div>

            <div className="mt-1 text-sm">
              The map refreshes automatically.
            </div>
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-slate-800">
          {hasLocation ? (
            <MapContainer
              center={[
                location.latitude as number,
                location.longitude as number,
              ]}
              zoom={16}
              scrollWheelZoom={true}
              className="h-[65vh] w-full"
            >
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <MapController
                latitude={location.latitude as number}
                longitude={location.longitude as number}
              />

              <Marker
                position={[
                  location.latitude as number,
                  location.longitude as number,
                ]}
                icon={markerIcon}
              >
                <Popup>
                  Current shared location
                </Popup>
              </Marker>
            </MapContainer>
          ) : (
            <div className="flex h-[65vh] items-center justify-center bg-slate-900 text-center">
              <div>
                <MapPin className="mx-auto mb-4 h-10 w-10 text-slate-500" />

                <p className="font-medium">
                  Waiting for location...
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  The user's device has not provided
                  GPS coordinates yet.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Clock className="h-4 w-4" />
              Last updated
            </div>

            <div className="mt-2 font-medium">
              {location?.updated_at
                ? new Date(
                    location.updated_at
                  ).toLocaleString()
                : "Waiting..."}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Clock className="h-4 w-4" />
              Tracking expires
            </div>

            <div className="mt-2 font-medium">
              {location?.expires_at
                ? new Date(
                    location.expires_at
                  ).toLocaleString()
                : "Unknown"}
            </div>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          This page shows a temporary location shared
          by the MindSense AI user. It does not provide
          medical or emergency-service dispatch.
        </p>
      </main>
    </div>
  );
}