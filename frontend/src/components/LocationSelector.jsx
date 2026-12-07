import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FaMapMarkerAlt, FaSearch } from "react-icons/fa";
import { IoClose, IoLocationOutline } from "react-icons/io5";
import { PiMapPinAreaFill, PiMapPinFill } from "react-icons/pi";
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MdOutlineKeyboardArrowDown } from "react-icons/md";
import { RiArrowDownWideFill } from "react-icons/ri";
import { VscLocation } from "react-icons/vsc";
import.meta.env.VITE_GEOCODE_MAPS_API_KEY;

const DEFAULT_LOCATION = {
  name: "Hyderabad",
  area: "",
  city: "Hyderabad",
  state: "Telangana",
  country: "India",
  latitude: 17.385,
  longitude: 78.4867,
  address: "Hyderabad, Telangana, India",
};

const photonUrl = "https://photon.komoot.io";

const markerIcon = new L.Icon({
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});


function MapController({ location }) {
  const map = useMap();

  useEffect(() => {
    const lat = location?.latitude;
    const lng = location?.longitude;

    if (
      lat == null ||
      lng == null ||
      String(lat).trim() === "" ||
      String(lng).trim() === ""
    ) {
      return;
    }

    const latitude = Number(lat);
    const longitude = Number(lng);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      console.warn("Invalid map coordinates:", {
        latitude: lat,
        longitude: lng,
        location,
      });
      return;
    }

    map.flyTo([latitude, longitude], 14, {
      duration: 0.8,
    });
  }, [location?.latitude, location?.longitude, map]);

  return null;
}

function MapClickHandler({ onLocationSelect }) {
  useMapEvents({
    click(event) {
      onLocationSelect(event.latlng.lat, event.latlng.lng);
    },
  });

  return null;
}

function parsePhotonFeature(feature) {
  const properties = feature?.properties || {};
  const coordinates = feature?.geometry?.coordinates || [];

  const longitude = Number(coordinates[0]);
  const latitude = Number(coordinates[1]);

  const area =
    properties.district || properties.suburb || properties.locality || "";

  const city = properties.city || properties.county || "";

  const state = properties.state || "";

  const country = properties.country || "";

  const postcode = properties.postcode || "";

  const name = properties.name || area || city || "Selected location";

  const addressParts = [
    properties.name,
    properties.street,
    properties.housenumber,
    area,
    city,
    state,
    postcode,
    country,
  ].filter(Boolean);

  return {
    name,
    area,
    city,
    state,
    country,
    postcode,
    latitude,
    longitude,
    address: [...new Set(addressParts)].join(", "),
    placeId: properties.osm_id
      ? `${properties.osm_type || ""}-${properties.osm_id}`
      : "",
  };
}

export default function LocationSelector({
  selectedLocation,
  onLocationConfirm,
}) {
  const [open, setOpen] = useState(false);

  const [selected, setSelected] = useState(
    selectedLocation || DEFAULT_LOCATION,
  );

  const [search, setSearch] = useState(
    selectedLocation?.name || DEFAULT_LOCATION.name,
  );

  const [suggestions, setSuggestions] = useState([]);

  const [loading, setLoading] = useState(false);

  const [searching, setSearching] = useState(false);

  const [error, setError] = useState("");

  const searchTimeoutRef = useRef(null);

  useEffect(() => {
    if (selectedLocation) {
      setSelected(selectedLocation);
      setSearch(selectedLocation.name || selectedLocation.city || "");
    }
  }, [selectedLocation]);

  useEffect(() => {
    return () => {
      clearTimeout(searchTimeoutRef.current);
    };
  }, []);

  const searchLocations = async (value) => {
    if (!value.trim()) {
      setSuggestions([]);
      return;
    }

    try {
      setSearching(true);

      const url =
        `${photonUrl}/api/?q=` + encodeURIComponent(value) + "&limit=6&lang=en";

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Location search failed");
      }

      const data = await response.json();

      const results = (data.features || [])
        .map(parsePhotonFeature)
        .filter(
          (location) =>
            Number.isFinite(location.latitude) &&
            Number.isFinite(location.longitude) &&
            location.latitude >= -90 &&
            location.latitude <= 90 &&
            location.longitude >= -180 &&
            location.longitude <= 180,
        );

      setSuggestions(results);
    } catch (err) {
      console.error("Photon search error:", err);

      setSuggestions([]);
    } finally {
      setSearching(false);
    }
  };

  const handleSearchChange = (value) => {
    setSearch(value);
    setError("");

    clearTimeout(searchTimeoutRef.current);

    if (!value.trim()) {
      setSuggestions([]);
      return;
    }

    searchTimeoutRef.current = setTimeout(() => {
      searchLocations(value);
    }, 500);
  };

  const selectLocation = (location) => {
    setSelected(location);
    setSearch(location.name || location.city || "");
    setSuggestions([]);
    setError("");
  };

  const reverseGeocode = async (latitude, longitude) => {
    try {
      setLoading(true);
      setError("");

      const url = `${photonUrl}/reverse?lat=${latitude}` + `&lon=${longitude}`;

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Reverse geocoding failed");
      }

      const data = await response.json();

      const feature = data.features?.[0];

      if (!feature) {
        throw new Error("No location found");
      }

      const location = parsePhotonFeature(feature);

      setSelected(location);

      setSearch(location.name || location.city || "");

      return location;
    } catch (err) {
      console.error("Reverse geocoding error:", err);

      setError("Unable to identify this location.");

      return null;
    } finally {
      setLoading(false);
    }
  };

  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("Your browser does not support location services.");
      return;
    }

    setLoading(true);
    setError("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude;

        const longitude = position.coords.longitude;

        await reverseGeocode(latitude, longitude);
      },
      (err) => {
        console.error("GPS error:", err);

        setLoading(false);

        if (err.code === 1) {
          setError(
            "Location permission was denied. Please allow location access.",
          );
        } else {
          setError("Unable to get your current location.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      },
    );
  };

  const handleMapLocation = async (latitude, longitude) => {
    await reverseGeocode(latitude, longitude);
  };

  const handleConfirm = () => {
    if (!selected?.latitude || !selected?.longitude) {
      setError("Please select a valid location.");
      return;
    }

    const locationToSave = {
      ...selected,
      latitude: Number(selected.latitude),
      longitude: Number(selected.longitude),
    };

    localStorage.setItem("stayluxe_location", JSON.stringify(locationToSave));

    onLocationConfirm(locationToSave);

    setOpen(false);
  };

  const handleOpen = () => {
    setOpen(true);
    setError("");

    const location = selectedLocation || selected || DEFAULT_LOCATION;

    setSelected(location);

    setSearch(location.name || location.city || "");
  };

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className="group flex items-center gap-1 cursor-pointer text-sm md:text-base font-medium text-secondary transition-all duration-300 hover:text-primary"
      >
        <PiMapPinFill className="text-primary text-2xl" />

        <span>{selected?.name || selected?.city || "Select location"}</span>

        <span className="text-xs transition-transform duration-300 group-hover:text-primary">
          <MdOutlineKeyboardArrowDown size={18} />
        </span>
      </button>

      {open &&
        createPortal(
          <div className="fixed inset-0 z-[99999] flex items-center justify-center overflow-y-auto bg-black/50 p-4 sm:p-6">
            <div className="relative flex h-[min(85dvh,720px)] max-h-[calc(100dvh-2rem)] min-h-[420px] w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            {/* LEFT PANEL */}
            <div className="flex w-full flex-col md:w-[42%]">
              <div className="flex items-center justify-between border-b px-5 py-4">
                <div>
                  <h2 className="text-xl font-bold text-[#20244c]">
                    Select your location
                  </h2>

                  <p className="text-sm text-gray-400">
                    We'll show stays & experiences near you
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-full bg-gray-100 p-2 text-gray-500 hover:bg-gray-200"
                >
                  <IoClose className="text-xl" />
                </button>
              </div>

              <div className="p-5">
                {/* SEARCH */}
                <div className="relative">
                  <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-gray-400" />

                  <input
                    value={search}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    placeholder="Search for area, city, or pin code"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 py-4 pl-11 pr-4 outline-none transition-all duration-300 focus:border-primary focus:ring-2 focus:ring-primary/10"
                  />

                  {searching && (
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                      Searching...
                    </div>
                  )}

                  {suggestions.length > 0 && (
                    <div className="absolute left-0 right-0 top-full z-[10000] mt-2 max-h-64 overflow-y-auto rounded-xl border bg-white shadow-xl">
                      {suggestions.map((location, index) => (
                        <button
                          type="button"
                          key={`${location.placeId}-${index}`}
                          onClick={() => selectLocation(location)}
                          className="flex w-full items-start gap-3 border-b px-4 py-3 text-left last:border-b-0 hover:bg-gray-50"
                        >
                          <FaMapMarkerAlt className="mt-1 shrink-0 text-primary" />

                          <div>
                            <p className="font-semibold text-gray-800">
                              {location.name}
                            </p>

                            <p className="text-xs text-gray-500">
                              {location.address}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* CURRENT LOCATION */}
                <button
                  type="button"
                  onClick={handleCurrentLocation}
                  className="mt-4 flex w-full items-center gap-4 rounded-xl border border-secondary/20 bg-secondary/5 px-4 py-4 text-left transition-all duration-300 hover:bg-secondary/10 hover:border-secondary/40 hover:shadow-md"
                >
                  <span className="rounded-full bg-secondary p-3 text-white shadow-md shadow-secondary/20">
                    <IoLocationOutline className="text-xl" />
                  </span>

                  <span>
                    <span className="block font-semibold text-secondary">
                      Use my current location
                    </span>

                    <span className="text-sm text-secondary/60">Using GPS</span>
                  </span>
                </button>

                {/* SELECTED LOCATION */}
                {selected && (
                  <div className="mt-5 rounded-xl border border-gray-100 bg-gray-50 p-4">
                    <div className="flex gap-3">
                      <FaMapMarkerAlt className="mt-1 shrink-0 text-primary" />

                      <div className="min-w-0">
                        <p className="font-semibold text-gray-800">
                          {selected.name}
                        </p>

                        <p className="mt-1 text-sm text-gray-500">
                          {selected.address}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {loading && (
                  <p className="mt-4 text-center text-sm text-gray-500">
                    Finding location...
                  </p>
                )}

                {error && (
                  <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                    {error}
                  </p>
                )}
              </div>
            </div>

            {/* MAP */}
            <div className="relative hidden flex-1 md:block">
              <MapContainer
                center={[
                  Number.isFinite(Number(selected?.latitude)) &&
                  selected?.latitude != null &&
                  Number(selected.latitude) >= -90 &&
                  Number(selected.latitude) <= 90
                    ? Number(selected.latitude)
                    : DEFAULT_LOCATION.latitude,

                  Number.isFinite(Number(selected?.longitude)) &&
                  selected?.longitude != null &&
                  Number(selected.longitude) >= -180 &&
                  Number(selected.longitude) <= 180
                    ? Number(selected.longitude)
                    : DEFAULT_LOCATION.longitude,
                ]}
                zoom={13}
                scrollWheelZoom
                className="h-full w-full"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <MapController location={selected} />

                <MapClickHandler onLocationSelect={handleMapLocation} />

                {selected?.latitude && selected?.longitude && (
                  <Marker
                    position={[selected.latitude, selected.longitude]}
                    icon={markerIcon}
                    draggable
                    eventHandlers={{
                      dragend: (event) => {
                        const marker = event.target;

                        const position = marker.getLatLng();

                        handleMapLocation(position.lat, position.lng);
                      },
                    }}
                  />
                )}
              </MapContainer>

              {/* ACTIONS */}
              <div className="absolute bottom-5 left-5 right-5 z-[1000] rounded-2xl border border-white/50 bg-white/90 p-3 shadow-lg backdrop-blur">
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="w-1/2 rounded-xl bg-white px-5 py-3 font-semibold text-gray-700 shadow-sm"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handleConfirm}
                    className="group relative w-1/2 overflow-hidden rounded-xl bg-primary px-5 py-3 font-semibold text-white shadow-md shadow-primary/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary/95 hover:shadow-lg"
                  >
                    Confirm location
                  </button>
                </div>
              </div>
            </div>

            {/* MOBILE ACTIONS */}
            <div className="absolute bottom-5 left-5 right-5 z-[1000] flex gap-3 md:hidden">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="w-1/2 rounded-xl bg-white px-5 py-3 font-semibold text-gray-700 shadow-lg"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirm}
                className="w-1/2 rounded-xl bg-primary px-5 py-3 font-semibold text-white shadow-lg shadow-primary/20 transition-all duration-300 hover:bg-primary/95"
              >
                Confirm
              </button>
            </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
