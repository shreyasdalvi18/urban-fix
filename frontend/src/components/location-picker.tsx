
"use client";

import { useEffect, useRef, useState } from "react";
import type {
  Map as MapLibreMap,
  Marker as MapLibreMarker,
  MapMouseEvent,
} from "maplibre-gl";

type Props = {
  onLocationChange: (latitude: number, longitude: number) => void;
};

type MapWithPin = MapLibreMap & {
  placePin?: (lng: number, lat: number) => void;
};

export default function LocationPicker({ onLocationChange }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapWithPin | null>(null);
  const markerRef = useRef<MapLibreMarker | null>(null);
  const callbackRef = useRef(onLocationChange);

  const [selected, setSelected] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const [mapReady, setMapReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    callbackRef.current = onLocationChange;
  }, [onLocationChange]);

  useEffect(() => {
    let cancelled = false;

    async function initializeMap() {
      const maplibregl = await import("maplibre-gl");

      if (cancelled || !containerRef.current) return;

      const map: MapWithPin = new maplibregl.Map({
        container: containerRef.current,
        center: [73.8567, 18.5204],
        zoom: 11,
        style: {
          version: 8,
          sources: {
            osm: {
              type: "raster",
              tiles: [
                "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
              ],
              tileSize: 256,
              attribution: "© OpenStreetMap contributors",
            },
          },
          layers: [
            {
              id: "osm",
              type: "raster",
              source: "osm",
            },
          ],
        },
      });

      mapRef.current = map;

      map.addControl(
        new maplibregl.NavigationControl(),
        "top-right"
      );

      map.on("load", () => {
        if (!cancelled) setMapReady(true);
      });

      function placePin(lng: number, lat: number) {
        setSelected({ lat, lng });
        callbackRef.current(lat, lng);

        if (!markerRef.current) {
          const element = document.createElement("div");

          element.style.width = "25px";
          element.style.height = "25px";
          element.style.background = "#ff654d";
          element.style.border = "4px solid #171717";
          element.style.borderRadius = "50% 50% 50% 0";
          element.style.transform = "rotate(-45deg)";
          element.style.boxShadow = "3px 3px 0 #171717";

          const marker = new maplibregl.Marker({
            element,
            draggable: true,
            anchor: "bottom",
          })
            .setLngLat([lng, lat])
            .addTo(map);

          markerRef.current = marker;

          marker.on("dragend", () => {
            const position = marker.getLngLat();
            placePin(position.lng, position.lat);
          });
        } else {
          markerRef.current.setLngLat([lng, lat]);
        }
      }

      map.on("click", (event: MapMouseEvent) => {
        placePin(event.lngLat.lng, event.lngLat.lat);
      });

      map.placePin = placePin;
    }

    initializeMap().catch(() => {
      if (!cancelled) {
        setError("Could not load the map. Check your internet connection.");
      }
    });

    return () => {
      cancelled = true;
      markerRef.current?.remove();
      mapRef.current?.remove();
      markerRef.current = null;
      mapRef.current = null;
    };
  }, []);

  function locateMe() {
    setError("");

    if (!navigator.geolocation) {
      setError("Location is not supported by this browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        const map = mapRef.current;

        map?.flyTo({
          center: [lng, lat],
          zoom: 16,
        });

        map?.placePin?.(lng, lat);
      },
      () => {
        setError(
          "Location permission denied. You can still click the map to place a pin."
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      }
    );
  }

  return (
    <section className="brut overflow-hidden bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink bg-secondary p-4">
        <div>
          <p className="text-xs font-black uppercase tracking-widest">
            Pin the complaint location
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Click the map or drag the coral pin
          </p>
        </div>

        <button
          type="button"
          onClick={locateMe}
          className="brut-flat bg-accent px-3 py-2 text-xs font-black uppercase"
        >
          Use my location
        </button>
      </div>

      <div className="relative">
        <div
          ref={containerRef}
          className="h-[340px] w-full bg-secondary"
        />

        {!mapReady && (
          <div className="absolute inset-0 flex items-center justify-center bg-secondary/90 text-xs font-bold uppercase">
            Loading Pune map...
          </div>
        )}
      </div>

      <div className="border-t-2 border-ink p-4">
        {selected ? (
          <div className="text-xs font-bold">
            <p className="uppercase tracking-widest text-low">
              Location selected
            </p>
            <p className="mt-2">
              Latitude: {selected.lat.toFixed(6)}
            </p>
            <p>
              Longitude: {selected.lng.toFixed(6)}
            </p>
          </div>
        ) : (
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
            No pin selected — click the map to mark the location
          </p>
        )}

        {error && (
          <p className="mt-2 text-xs font-bold text-red-600">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}

