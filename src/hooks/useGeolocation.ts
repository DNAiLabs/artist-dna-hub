import { useEffect, useState } from "react";

export interface Coords {
  lat: number;
  lng: number;
}

export type GeoStatus = "idle" | "prompt" | "granted" | "denied" | "unavailable";

// Default: Studio City / Valley anchor — matches the curated venue list.
const FALLBACK: Coords = { lat: 34.1436, lng: -118.4017 };

export const useGeolocation = () => {
  const [coords, setCoords] = useState<Coords>(FALLBACK);
  const [status, setStatus] = useState<GeoStatus>("idle");
  const [usingFallback, setUsingFallback] = useState(true);

  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setStatus("unavailable");
      return;
    }
    setStatus("prompt");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setStatus("granted");
        setUsingFallback(false);
      },
      () => {
        setStatus("denied");
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60_000 }
    );
  }, []);

  return { coords, status, usingFallback };
};

/** Haversine — miles between two GPS points. */
export const distanceMiles = (a: Coords, b: Coords): number => {
  const R = 3958.8; // Earth radius in miles
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
