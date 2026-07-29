import { useEffect, useRef, useState, useCallback } from "react";
import mapboxgl from "mapbox-gl";
import MapboxDirections from "@mapbox/mapbox-gl-directions/dist/mapbox-gl-directions";
import "mapbox-gl/dist/mapbox-gl.css";
import "@mapbox/mapbox-gl-directions/dist/mapbox-gl-directions.css";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { getDistance } from "../../../utils/distance";

const MAPBOX_TOKEN = process.env.REACT_APP_MAPBOX_TOKEN;

const ALL_CATEGORIES = ["Food and Drink", "Nature Spots", "Landmarks", "Hikes", "Museums"];

const CATEGORY_COLORS = {
  "Food and Drink": "#f59e0b",
  "Nature Spots":   "#10b981",
  "Landmarks":      "#8b5cf6",
  "Hikes":          "#14b8a6",
  "Museums":        "#3b82f6",
};

// ── Formatting helpers ────────────────────────────────────────────────────────

// seconds → "2h 34m" | "45 min"
function formatRouteDuration(seconds) {
  const totalMin = Math.round(seconds / 60);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

// meters → "215 km"
function formatRouteDistance(meters) {
  return `${Math.round(meters / 1000)} km`;
}

// minutes → "45 min" | "1h 30m"
function formatMins(mins) {
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

// ── Shared sub-components ─────────────────────────────────────────────────────

function CategoryBadge({ category }) {
  const bg = CATEGORY_COLORS[category] || "#6b7280";
  return (
    <span
      style={{
        display: "inline-block",
        fontSize: "10px",
        fontWeight: "600",
        color: "white",
        backgroundColor: bg,
        borderRadius: "4px",
        padding: "1px 6px",
        verticalAlign: "middle",
        flexShrink: 0,
      }}
    >
      {category}
    </span>
  );
}

function SectionHeader({ label }) {
  return (
    <li
      style={{
        padding: "6px 14px 4px",
        fontSize: "11px",
        fontWeight: "700",
        color: "#6b7280",
        textTransform: "uppercase",
        letterSpacing: "0.05em",
        backgroundColor: "#f9fafb",
        borderBottom: "1px solid #e5e7eb",
        userSelect: "none",
        cursor: "default",
      }}
    >
      {label}
    </li>
  );
}

function AddressItem({ label, onSelect }) {
  const [hovered, setHovered] = useState(false);
  return (
    <li
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onMouseDown={onSelect}
      style={{
        padding: "9px 14px",
        cursor: "pointer",
        fontSize: "13px",
        backgroundColor: hovered ? "#f0f4ff" : "white",
        borderBottom: "1px solid #f0f0f0",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
      }}
    >
      {label}
    </li>
  );
}

function DropdownPoiItem({ poi, onSelect }) {
  const [hovered, setHovered] = useState(false);
  return (
    <li
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onMouseDown={onSelect}
      style={{
        padding: "9px 14px",
        cursor: "pointer",
        fontSize: "13px",
        backgroundColor: hovered ? "#fffbeb" : "white",
        borderBottom: "1px solid #f0f0f0",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "4px", flexWrap: "wrap" }}>
        <span
          style={{
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "140px",
            fontWeight: "500",
          }}
        >
          {poi.name}
        </span>
        <CategoryBadge category={poi.category} />
      </div>
      <div style={{ fontSize: "11px", color: "#6b7280", marginTop: "2px" }}>{poi.city}</div>
    </li>
  );
}

function Spinner() {
  return (
    <div style={{ textAlign: "center", padding: "20px" }}>
      <div
        className="nav-spinner"
        style={{
          width: "22px",
          height: "22px",
          border: "3px solid #e5e7eb",
          borderTop: "3px solid #2563eb",
          borderRadius: "50%",
          margin: "0 auto",
        }}
      />
    </div>
  );
}

// ── Recommendation card ───────────────────────────────────────────────────────

function PoiCard({ poi, onAdd }) {
  const detourMins = poi.detour_minutes != null ? Math.round(Number(poi.detour_minutes)) : 0;
  const visitMins  = poi.visitDuration  != null ? Math.round(parseFloat(poi.visitDuration) * 60) : 0;
  const totalMins  = detourMins + visitMins;
  const [hovered, setHovered] = useState(false);

  return (
    <div
      style={{
        backgroundColor: "#fafafa",
        borderRadius: "8px",
        padding: "12px",
        marginBottom: "8px",
        border: "1px solid #e5e7eb",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "4px" }}>
            <span style={{ fontWeight: "600", fontSize: "13px" }}>{poi.name}</span>
            {poi.rating != null && (
              <span style={{ fontSize: "12px", color: "#f59e0b", fontWeight: "600" }}>
                ★ {parseFloat(poi.rating).toFixed(1)}
              </span>
            )}
          </div>
          <div style={{ marginTop: "4px" }}>
            <CategoryBadge category={poi.category} />
            {(() => {
              let poiVibes = poi.vibe;
              if (typeof poiVibes === "string") {
                try { poiVibes = JSON.parse(poiVibes); } catch (_) { poiVibes = []; }
              }
              if (!Array.isArray(poiVibes) || poiVibes.length === 0) return null;
              return poiVibes.map(v => (
                <span key={v} style={{
                  display: "inline-block", fontSize: "9px", fontWeight: "600",
                  color: "#7c3aed", backgroundColor: "#ede9fe", borderRadius: "4px",
                  padding: "1px 5px", marginLeft: "4px",
                }}>{v}</span>
              ));
            })()}
          </div>
          <div
            style={{
              marginTop: "6px",
              fontSize: "11px",
              color: "#6b7280",
              display: "flex",
              gap: "8px",
              flexWrap: "wrap",
            }}
          >
            <span>+{detourMins} min detour</span>
            {poi.visitDuration != null && (
              <span>~{parseFloat(poi.visitDuration).toFixed(1)}h visit</span>
            )}
            <span style={{ fontWeight: "600", color: "#374151" }}>{formatMins(totalMins)} total</span>
          </div>
        </div>
        <button
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onClick={() => onAdd(poi)}
          style={{
            padding: "6px 10px",
            fontSize: "12px",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            backgroundColor: hovered ? "#1d4ed8" : "#2563eb",
            color: "white",
            fontWeight: "600",
            flexShrink: 0,
            transition: "background-color 0.15s",
          }}
        >
          + Add
        </button>
      </div>
    </div>
  );
}

// ── Autocomplete input for a single stop ──────────────────────────────────────
// FIX: AbortController cancels stale requests when the user types quickly.
// FIX: Debounce timer is cleaned up on unmount to prevent state updates on dead component.

function StopInput({ value, placeholder, onChange, onSelect }) {
  const [results, setResults] = useState({ addresses: [], pois: [] });
  const [open, setOpen]       = useState(false);
  const debounceRef           = useRef(null);
  const abortRef              = useRef(null);   // cancels in-flight fetch
  const wrapperRef            = useRef(null);

  // Close dropdown on outside click (covers map canvas clicks too)
  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Cleanup debounce timer and any in-flight request on unmount
  useEffect(() => {
    return () => {
      clearTimeout(debounceRef.current);
      if (abortRef.current) abortRef.current.abort();
    };
  }, []);

  const fetchSuggestions = useCallback((query) => {
    // Cancel previous in-flight request before starting a new one
    if (abortRef.current) abortRef.current.abort();

    if (!query || query.trim().length < 2) {
      setResults({ addresses: [], pois: [] });
      setOpen(false);
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    const { signal } = controller;

    const mapboxUrl =
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json` +
      `?access_token=${MAPBOX_TOKEN}` +
      `&country=ca` +
      `&bbox=-95.15,41.67,-74.34,56.86` +
      `&types=address,place,poi` +
      `&limit=5`;

    Promise.all([
      fetch(mapboxUrl, { signal })
        .then((r) => r.json())
        .catch((err) => { if (err.name !== "AbortError") return { features: [] }; throw err; }),
      fetch(`/api/pois?search=${encodeURIComponent(query)}`, { signal })
        .then((r) => r.json())
        .catch((err) => { if (err.name !== "AbortError") return []; throw err; }),
    ])
      .then(([mapboxData, poisData]) => {
        const addresses = mapboxData.features || [];
        const pois      = Array.isArray(poisData) ? poisData : [];
        setResults({ addresses, pois });
        setOpen(addresses.length > 0 || pois.length > 0);
      })
      .catch((err) => {
        // AbortError means a newer request is in flight — ignore silently
        if (err.name !== "AbortError") {
          setResults({ addresses: [], pois: [] });
          setOpen(false);
        }
      });
  }, []);

  const handleChange = (e) => {
    const val = e.target.value;
    onChange(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchSuggestions(val), 300);
  };

  const handleSelectAddress = (feature) => {
    const [lng, lat] = feature.center;
    onSelect({ displayName: feature.place_name, coordinates: [lng, lat], poiId: null, type: "address" });
    setResults({ addresses: [], pois: [] });
    setOpen(false);
  };

  const handleSelectPoi = (poi) => {
    onSelect({
      displayName: poi.name,
      coordinates: [parseFloat(poi.lng), parseFloat(poi.lat)],
      poiId: poi.id,
      type: "poi",
    });
    setResults({ addresses: [], pois: [] });
    setOpen(false);
  };

  const hasResults = results.addresses.length > 0 || results.pois.length > 0;

  return (
    <div ref={wrapperRef} style={{ position: "relative", flex: 1 }}>
      <input
        type="text"
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        autoComplete="off"
        style={{
          width: "100%",
          padding: "10px",
          borderRadius: "8px",
          border: "1px solid #ccc",
          boxSizing: "border-box",
        }}
      />
      {open && hasResults && (
        <ul
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            margin: 0,
            marginTop: "4px",
            padding: 0,
            listStyle: "none",
            backgroundColor: "white",
            borderRadius: "8px",
            boxShadow: "0 4px 16px rgba(0,0,0,0.18)",
            zIndex: 9999,
            overflow: "hidden",
          }}
        >
          {/* Hide section entirely if no results — no "no results" noise */}
          {results.addresses.length > 0 && (
            <>
              <SectionHeader label="📍 Addresses" />
              {results.addresses.map((f) => (
                <AddressItem key={f.id} label={f.place_name} onSelect={() => handleSelectAddress(f)} />
              ))}
            </>
          )}
          {results.pois.length > 0 && (
            <>
              <SectionHeader label="⭐ Points of Interest" />
              {results.pois.map((p) => (
                <DropdownPoiItem key={p.id} poi={p} onSelect={() => handleSelectPoi(p)} />
              ))}
            </>
          )}
        </ul>
      )}
    </div>
  );
}

// ── Draggable marker element factory ─────────────────────────────────────────
// Returns a 28px circle with a bold letter, used for all trip stop markers.

function createLabeledMarkerEl(letter, color) {
  const el = document.createElement("div");
  el.style.width = "28px";
  el.style.height = "28px";
  el.style.borderRadius = "50%";
  el.style.backgroundColor = color;
  el.style.border = "2px solid white";
  el.style.boxShadow = "0 2px 6px rgba(0,0,0,0.35)";
  el.style.display = "flex";
  el.style.alignItems = "center";
  el.style.justifyContent = "center";
  el.style.color = "white";
  el.style.fontSize = "13px";
  el.style.fontWeight = "bold";
  el.style.fontFamily = "sans-serif";
  el.style.userSelect = "none";
  el.textContent = letter;
  return el;
}

// ── Main Navigation component ─────────────────────────────────────────────────

function Navigation({ setPage }) {
  const mapRef                = useRef(null);
  const directionsRef         = useRef(null);
  const markersRef            = useRef([]);
  const draggableMarkersRef   = useRef([]);  // one per stop that has coordinates
  const tripStopsRef          = useRef([]);  // always mirrors tripStops state
  const itineraryDropdownRef  = useRef(null);
  const tripDropdownRef       = useRef(null);

  const emptyStop = () => ({ displayName: "", coordinates: null, poiId: null, type: "address" });

  const [tripStops,       setTripStops]       = useState([emptyStop(), emptyStop()]);
  const [routeCoords,     setRouteCoords]      = useState([]);
  const [routeDuration,   setRouteDuration]    = useState(0);   // seconds, from Mapbox route event
  const [routeDistance,   setRouteDistance]    = useState(0);   // meters,  from Mapbox route event
  const [extraTimeHours,  setExtraTimeHours]   = useState(2);   // 1–10 hour range
  const [checkedCats,     setCheckedCats]      = useState(ALL_CATEGORIES);
  const [recommendations, setRecommendations]  = useState([]);
  const [loadingRecs,     setLoadingRecs]      = useState(false);
  const [recsError,       setRecsError]        = useState(null);  // user-visible error string
  const [panelOpen,             setPanelOpen]             = useState(true);
  const [directionsSteps,       setDirectionsSteps]       = useState([]);
  const [directionsOpen,        setDirectionsOpen]        = useState(false);
  const [userVibes,             setUserVibes]             = useState([]);
  const [showItineraryDropdown, setShowItineraryDropdown] = useState(false);
  const [userItineraries,       setUserItineraries]       = useState([]);
  const [loadingItineraries,    setLoadingItineraries]    = useState(false);
  const [showTripDropdown,      setShowTripDropdown]      = useState(false);
  const [userTrips,             setUserTrips]             = useState([]);
  const [loadingTrips,          setLoadingTrips]          = useState(false);
  const [activeTripId,          setActiveTripId]          = useState(null);
  const [activeTripTitle,       setActiveTripTitle]       = useState("");
  const [showSavePopup,         setShowSavePopup]         = useState(false);
  const [newTripTitle,          setNewTripTitle]          = useState("");
  const [tripDeleteConfirmId,   setTripDeleteConfirmId]   = useState(null);
  const [overwriteTargetId,     setOverwriteTargetId]     = useState(null);

  // Keep ref in sync so async callbacks always see the latest stops
  useEffect(() => {
    tripStopsRef.current = tripStops;
  }, [tripStops]);

  // ── Map initialisation ──────────────────────────────────────────────────────
  // FIX: `mounted` flag prevents setupMap from running on an unmounted component
  //      (geolocation callback is async and can fire after unmount).
  // FIX: route event listener is stored and removed in cleanup to prevent leaks.
  useEffect(() => {
    mapboxgl.accessToken = MAPBOX_TOKEN;
    let mounted = true;

    // Defined outside setupMap so cleanup can call .off() with the same reference
    const onRoute = (event) => {
      if (!mounted) return;
      const route = event.route?.[0];
      if (!route) return;
      if (route.geometry?.coordinates) {
        setRouteCoords(route.geometry.coordinates);
      }
      if (route.duration != null) setRouteDuration(route.duration);
      if (route.distance != null) setRouteDistance(route.distance);
    };

    function setupMap(center) {
      if (!mounted) return;

      mapRef.current = new mapboxgl.Map({
        container: "map",
        style: "mapbox://styles/mapbox/streets-v11",
        center,
        zoom: 11,
      });

      mapRef.current.addControl(new mapboxgl.NavigationControl(), "top-right");

      directionsRef.current = new MapboxDirections({
        accessToken: mapboxgl.accessToken,
        profile: "mapbox/driving",
        // Keep Mapbox's own input panel hidden; we drive it programmatically
        controls: { inputs: false, instructions: false },
        marker: false,
      });

      mapRef.current.addControl(directionsRef.current, "top-left");
      directionsRef.current.on("route", onRoute);
    }

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setupMap([pos.coords.longitude, pos.coords.latitude]),
        ()    => setupMap([-79.3832, 43.6532]),
        { enableHighAccuracy: true }
      );
    } else {
      setupMap([-79.3832, 43.6532]);
    }

    return () => {
      mounted = false;
      // Remove the route listener before destroying the map
      if (directionsRef.current) {
        try {
          directionsRef.current.off("route", onRoute);
        } catch (e) {
          // .off() may not exist on all versions of MapboxDirections — ignore silently
        }
      }
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      draggableMarkersRef.current.forEach((m) => m.remove());
      draggableMarkersRef.current = [];
      if (mapRef.current) mapRef.current.remove();
    };
  }, []);

  // ── Load user preferences to pre-check category filters ───────────────────
  useEffect(() => {
    const syncCategoriesFromPrefs = (prefs) => {
      const normalized = (prefs || []).map((item) => (item === "Cafes" ? "Food and Drink" : item));
      const valid = ALL_CATEGORIES.filter((c) => normalized.includes(c));
      setCheckedCats(valid.length > 0 ? valid : ALL_CATEGORIES);
    };

    const user_id = localStorage.getItem("user_id");
    if (user_id) {
      fetch(`/api/preferences/${user_id}`)
        .then((r) => {
          if (!r.ok) throw new Error("not found");
          return r.json();
        })
        .then((data) => {
          let prefs = data.preference_list || [];
          if (typeof prefs === "string") {
            try { prefs = JSON.parse(prefs); } catch (_) { prefs = []; }
          }
          syncCategoriesFromPrefs(prefs);
        })
        .catch(() => {
          setCheckedCats(ALL_CATEGORIES);
        });
    }

    const onPrefsUpdated = (event) => {
      syncCategoriesFromPrefs(event.detail);
    };

    window.addEventListener("preferencesUpdated", onPrefsUpdated);
    return () => {
      window.removeEventListener("preferencesUpdated", onPrefsUpdated);
    };
  }, []);

  // ── Fetch user vibes ────────────────────────────────────────────────────────
  useEffect(() => {
    const user_id = localStorage.getItem("user_id");
    if (user_id) {
      fetch(`/api/vibes/${user_id}`)
        .then(r => r.json())
        .then(data => {
          let vibes = data.selected_vibe || [];
          if (typeof vibes === "string") {
            try { vibes = JSON.parse(vibes); } catch (_) { vibes = vibes ? [vibes] : []; }
          }
          setUserVibes(Array.isArray(vibes) ? vibes : []);
        })
        .catch(() => setUserVibes([]));
    }
  }, []);

  // ── Fetch recommendations whenever route / budget / categories change ──────
  // FIX: AbortController via useEffect cleanup cancels the in-flight request
  //      when dependencies change (rapid slider drags, category toggles, route updates).
  //      Only the response from the most recently started request ever updates state.
  useEffect(() => {
    if (routeCoords.length === 0) {
      setRecommendations([]);
      setRecsError(null);
      return;
    }
    if (checkedCats.length === 0) {
      setRecommendations([]);
      setRecsError(null);
      return;
    }
    if (extraTimeHours <= 0) {
      setRecommendations([]);
      setRecsError(null);
      return;
    }

    const controller = new AbortController();

    setLoadingRecs(true);
    setRecsError(null);

    const excludedIds = tripStopsRef.current
      .filter((s) => s.poiId != null)
      .map((s) => s.poiId);

    fetch("/api/pois/along-route", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        route_coords:       routeCoords,
        max_detour_minutes: extraTimeHours * 60,
        categories:         checkedCats,
        excluded_ids:       excludedIds,
      }),
    })
      .then((r) => {
        if (!r.ok) throw new Error(`Server error ${r.status}`);
        return r.json();
      })
      .then((data) => {
        let recs = Array.isArray(data) ? data : [];
        if (userVibes.length > 0) {
          recs = recs.filter(poi => {
            let poiVibes = poi.vibe;
            if (typeof poiVibes === "string") {
              try { poiVibes = JSON.parse(poiVibes); } catch (_) { poiVibes = []; }
            }
            if (!Array.isArray(poiVibes) || poiVibes.length === 0) return true;
            return poiVibes.some(v => userVibes.includes(v));
          });
        }
        setRecommendations(recs);
        setLoadingRecs(false);
      })
      .catch((err) => {
        if (err.name === "AbortError") return; // superseded by a newer request — no state update
        setRecsError("Could not load recommendations. Please try again.");
        setLoadingRecs(false);
      });

    // Returning the abort call is the canonical React pattern for cancelling fetches.
    // When dependencies change, React calls this before running the next effect.
    return () => controller.abort();
  }, [routeCoords, extraTimeHours, checkedCats, userVibes]);

  // ── Route helpers ──────────────────────────────────────────────────────────

  // Not wrapped in useCallback so it can freely reference state setters.
  // Two-path design:
  //   1. setOrigin/setWaypoint/setDestination → draws the route on the map and
  //      may fire the `onRoute` event (used as backup).
  //   2. Direct Mapbox Directions API fetch → primary, reliable source of route
  //      geometry, duration, and distance. Handles disk-cache responses and
  //      StrictMode double-mount cases where the `route` event doesn't fire.
  function executeBuildRoute(stops) {
    if (!directionsRef.current) return false;
    const valid = stops.filter((s) => s.coordinates !== null);
    if (valid.length < 2) return false;

    // Clear any previously drawn route and all stale waypoints BEFORE setting new ones.
    // Without this, going from 3 stops → 2 stops leaves the old waypoint registered in
    // the Directions control, so it draws the old 3-stop route visually even though
    // the direct API fetch returns the correct 2-stop data.
    directionsRef.current.removeRoutes();
    for (let i = 24; i >= 0; i--) {
      try { directionsRef.current.removeWaypoint(i); } catch (e) { /* index didn't exist */ }
    }

    // Step 1: drive the Directions control (draws the line + may fire 'route' event)
    directionsRef.current.setOrigin(valid[0].coordinates);
    for (let i = 1; i < valid.length - 1; i++) {
      directionsRef.current.setWaypoint(i - 1, valid[i].coordinates);
    }
    directionsRef.current.setDestination(valid[valid.length - 1].coordinates);

    // Show markers immediately — don't wait for the API response
    syncDraggableMarkers(stops);

    // Step 2: direct API fetch — guaranteed to populate routeCoords regardless of
    // whether the Directions control fires its 'route' event
    const coordString = valid.map((s) => s.coordinates.join(",")).join(";");
    const url =
      `https://api.mapbox.com/directions/v5/mapbox/driving/${coordString}` +
      `?geometries=geojson&overview=full&steps=true&access_token=${MAPBOX_TOKEN}`;

    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        const route = data.routes?.[0];
        if (route) {
          setRouteCoords(route.geometry.coordinates);
          setRouteDuration(route.duration  || 0);
          setRouteDistance(route.distance  || 0);
          // Extract turn-by-turn directions
          if (route.legs) {
            const steps = route.legs.flatMap((leg) =>
              leg.steps.map((step) => ({
                instruction: step.maneuver.instruction,
                distance: step.distance,
                duration: step.duration,
              }))
            );
            setDirectionsSteps(steps);
          }
          // Rebuild draggable markers so they match the (potentially new) stop list
          syncDraggableMarkers(stops);
        }
      })
      .catch((err) => console.error("Direct route fetch failed:", err));

    return true;
  }

  const buildRoute = () => {
    const success = executeBuildRoute(tripStops);
    if (!success) {
      alert("Please select at least 2 locations from the suggestions.");
    }
  };

  // ── Marker helpers ─────────────────────────────────────────────────────────

  // Rebuilds ALL stop markers as draggable labeled circles.
  // Called after every route build so markers always match the current stops.
  // Uses the full stops array (not just valid ones) so closure indices match
  // tripStops indices for correct state updates in the dragend handler.
  function syncDraggableMarkers(stops) {
    if (!mapRef.current) return;

    // Remove all previous draggable markers
    draggableMarkersRef.current.forEach((m) => m.remove());
    draggableMarkersRef.current = [];

    const total = stops.length;

    stops.forEach((stop, index) => {
      if (!stop.coordinates) return;

      const letter = String.fromCharCode(65 + index); // A, B, C, …
      const color =
        stop.type === "poi" ? "#f59e0b"    // gold  — DB POI
        : index === 0       ? "#22c55e"    // green — origin
        : index === total-1 ? "#ef4444"    // red   — destination
        :                     "#2563eb";   // blue  — waypoint

      const el = createLabeledMarkerEl(letter, color);

      const marker = new mapboxgl.Marker({ element: el, draggable: false, anchor: "center" })
        .setLngLat(stop.coordinates)
        .setPopup(
          new mapboxgl.Popup({ offset: 25 }).setHTML(`<strong>${stop.displayName}</strong>`)
        )
        .addTo(mapRef.current);

      draggableMarkersRef.current.push(marker);
    });
  }

  // ── Trip stop mutations ────────────────────────────────────────────────────

  const updateStopText = (index, displayName) => {
    const cleared = { displayName, coordinates: null, poiId: null, type: "address" };
    setTripStops((prev) => {
      const updated = [...prev];
      updated[index] = cleared;
      return updated;
    });
  };

  const selectStop = (index, stop) => {
    setTripStops((prev) => {
      const updated = [...prev];
      updated[index] = stop;
      return updated;
    });
  };

  const addStop = () => setTripStops((prev) => [...prev, emptyStop()]);

  const handleStopDragEnd = (result) => {
    if (!result.destination) return;
    const srcIdx = result.source.index;
    const destIdx = result.destination.index;
    if (srcIdx === destIdx) return;

    const reordered = Array.from(tripStops);
    const [moved] = reordered.splice(srcIdx, 1);
    reordered.splice(destIdx, 0, moved);
    setTripStops(reordered);

    // If a route is currently displayed, rebuild it with the new stop order
    const valid = reordered.filter((s) => s.coordinates !== null);
    if (valid.length >= 2) {
      executeBuildRoute(reordered);
    }
  };

  const removeStop = (index) => {
    if (tripStops.length <= 2) return;

    const newStops = tripStops.filter((_, i) => i !== index);
    setTripStops(newStops);

    const valid = newStops.filter((s) => s.coordinates !== null);
    if (valid.length >= 2) {
      // executeBuildRoute clears stale waypoints, redraws the route, and calls
      // syncDraggableMarkers — so markers automatically update to the new stop list.
      executeBuildRoute(newStops);
    } else if (directionsRef.current) {
      // Not enough stops — clear route, instructions, markers, and panel state
      directionsRef.current.removeRoutes();
      for (let i = 24; i >= 0; i--) {
        try { directionsRef.current.removeWaypoint(i); } catch (e) {}
      }
      draggableMarkersRef.current.forEach((m) => m.remove());
      draggableMarkersRef.current = [];
      setRouteCoords([]);
      setRouteDuration(0);
      setRouteDistance(0);
      setRecommendations([]);
      setDirectionsSteps([]);
      setDirectionsOpen(false);
    }
  };

  // ── Add recommended POI to trip ────────────────────────────────────────────

  function addPoiToTrip(poi) {
    const stops     = tripStopsRef.current;
    const poiCoords = [parseFloat(poi.lng), parseFloat(poi.lat)];

    // Find the consecutive stop pair where inserting this POI adds the least extra km
    let bestIdx       = 1; // default: insert between first and second stop
    let bestExtraDist = Infinity;

    for (let i = 0; i < stops.length - 1; i++) {
      if (!stops[i].coordinates || !stops[i + 1].coordinates) continue;
      const [lng1, lat1] = stops[i].coordinates;
      const [lng2, lat2] = stops[i + 1].coordinates;
      const [pLng, pLat] = poiCoords;

      const direct = getDistance(lat1, lng1, lat2, lng2);
      const viaPoi = getDistance(lat1, lng1, pLat, pLng) + getDistance(pLat, pLng, lat2, lng2);
      const extra  = viaPoi - direct;

      if (extra < bestExtraDist) {
        bestExtraDist = extra;
        bestIdx       = i + 1;
      }
    }

    const newStop = {
      displayName: poi.name,
      coordinates: poiCoords,
      poiId:       poi.id,
      type:        "poi",
    };

    const newStops = [...stops.slice(0, bestIdx), newStop, ...stops.slice(bestIdx)];
    setTripStops(newStops);

    // Reduce the extra time budget by the time this POI adds
    const detourHours = (poi.detour_minutes != null ? Number(poi.detour_minutes) : 0) / 60;
    const visitHours = poi.visitDuration != null ? parseFloat(poi.visitDuration) : 0;
    const totalHoursAdded = detourHours + visitHours;
    let newBudget = extraTimeHours - totalHoursAdded;
    // Round to nearest 0.5 (step matches slider)
    newBudget = Math.round(newBudget * 2) / 2;
    // Don't go below slider minimum
    newBudget = Math.max(1, newBudget);
    setExtraTimeHours(newBudget);

    // executeBuildRoute redraws the route and calls syncDraggableMarkers, which
    // rebuilds all markers (including a gold one for the new POI stop).
    executeBuildRoute(newStops);
  }

  const toggleCategory = (cat) => {
    setCheckedCats((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  // ── Itinerary loader ───────────────────────────────────────────────────────

  // Close itinerary dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (itineraryDropdownRef.current && !itineraryDropdownRef.current.contains(e.target)) {
        setShowItineraryDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close trip dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (tripDropdownRef.current && !tripDropdownRef.current.contains(e.target)) {
        setShowTripDropdown(false);
        setTripDeleteConfirmId(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const user_id = localStorage.getItem("user_id");
    if (!user_id) {
      setUserTrips([]);
      setUserItineraries([]);
      setActiveTripId(null);
      setActiveTripTitle("");
    }
  }, []);

  const fetchItineraries = async () => {
    const user_id = localStorage.getItem("user_id");
    if (!user_id) {
      setUserItineraries([]);
      alert("Please log in to view itineraries.");
      return;
    }
    setLoadingItineraries(true);
    try {
      const res = await fetch(`/api/itineraries/${user_id}`);
      const data = await res.json();
      setUserItineraries(Array.isArray(data) ? data : []);
    } catch {
      setUserItineraries([]);
    } finally {
      setLoadingItineraries(false);
    }
  };

  function loadItinerary(itinerary) {
    setShowItineraryDropdown(false);

    const startStop = {
      displayName: itinerary.start_address || "Start",
      coordinates: itinerary.start_lat && itinerary.start_lng
        ? [parseFloat(itinerary.start_lng), parseFloat(itinerary.start_lat)]
        : null,
      poiId: null,
      type: "address",
    };

    const hasEnd = itinerary.end_lat && itinerary.end_lng;
    const endStop = hasEnd
      ? {
          displayName: itinerary.end_address || "End",
          coordinates: [parseFloat(itinerary.end_lng), parseFloat(itinerary.end_lat)],
          poiId: null,
          type: "address",
        }
      : null;

    const poiStops = (itinerary.pois || []).map((poi) => ({
      displayName: poi.name,
      coordinates: [parseFloat(poi.lng), parseFloat(poi.lat)],
      poiId: poi.id,
      type: "poi",
    }));

    // Nearest-neighbor greedy ordering from the start location
    if (startStop.coordinates && poiStops.length > 1) {
      const ordered = [];
      const remaining = [...poiStops];
      let currentCoords = startStop.coordinates;

      while (remaining.length > 0) {
        let nearestIdx = 0;
        let nearestDist = Infinity;
        for (let i = 0; i < remaining.length; i++) {
          if (!remaining[i].coordinates) continue;
          const dist = getDistance(
            currentCoords[1], currentCoords[0],
            remaining[i].coordinates[1], remaining[i].coordinates[0]
          );
          if (dist < nearestDist) {
            nearestDist = dist;
            nearestIdx = i;
          }
        }
        ordered.push(remaining[nearestIdx]);
        currentCoords = remaining[nearestIdx].coordinates;
        remaining.splice(nearestIdx, 1);
      }

      const allStops = [startStop, ...ordered];
      if (endStop) allStops.push(endStop);
      setTripStops(allStops);
      executeBuildRoute(allStops);
    } else {
      const allStops = [startStop, ...poiStops];
      if (endStop) allStops.push(endStop);
      if (allStops.length < 2) allStops.push(emptyStop());
      setTripStops(allStops);
      if (allStops.filter((s) => s.coordinates).length >= 2) {
        executeBuildRoute(allStops);
      }
    }
  }

  // ── Trip save / load ───────────────────────────────────────────────────────

  const fetchTrips = async () => {
    const user_id = localStorage.getItem("user_id");
    if (!user_id) {
      setUserTrips([]);
      alert("Please log in to view trips.");
      return;
    }
    setLoadingTrips(true);
    try {
      const data = await fetch(`/api/trips/${user_id}`).then(r => r.json());
      setUserTrips(Array.isArray(data) ? data : []);
    } catch { setUserTrips([]); }
    finally { setLoadingTrips(false); }
  };

  function loadTrip(trip) {
    setShowTripDropdown(false);
    setActiveTripId(trip.id);
    setActiveTripTitle(trip.title);

    const stops = (trip.stops || [])
      .sort((a, b) => a.stop_order - b.stop_order)
      .map(s => ({
        displayName: s.displayName || "",
        coordinates: s.lng != null && s.lat != null ? [parseFloat(s.lng), parseFloat(s.lat)] : null,
        poiId: s.poiId || null,
        type: s.type || "address",
      }));

    if (stops.length < 2) {
      while (stops.length < 2) stops.push(emptyStop());
    }

    setTripStops(stops);
    const valid = stops.filter(s => s.coordinates);
    if (valid.length >= 2) executeBuildRoute(stops);
  }

  const saveTrip = async (title, overwriteId) => {
    const user_id = localStorage.getItem("user_id");
    if (!user_id) { alert("Please log in to save trips."); return; }

    const stops = tripStopsRef.current
      .filter(s => s.coordinates)
      .map((s, i) => ({
        displayName: s.displayName,
        lng: s.coordinates[0],
        lat: s.coordinates[1],
        poiId: s.poiId || null,
        type: s.type,
        stop_order: i + 1,
      }));

    if (stops.length < 2) { alert("Need at least 2 stops to save."); return; }

    try {
      let res;
      if (overwriteId) {
        res = await fetch(`/api/trips/${overwriteId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, stops }),
        });
      } else {
        res = await fetch("/api/trips", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user_id: parseInt(user_id), title, stops }),
        });
      }
      const data = await res.json();
      if (data.success) {
        setActiveTripId(overwriteId || data.trip_id);
        setActiveTripTitle(title);
        setShowSavePopup(false);
        setNewTripTitle("");
        setOverwriteTargetId(null);
        fetchTrips();
      } else {
        alert("Failed to save trip.");
      }
    } catch {
      alert("Error saving trip.");
    }
  };

  const deleteTrip = async (id) => {
    try {
      await fetch(`/api/trips/${id}`, { method: "DELETE" });
      setUserTrips(prev => prev.filter(t => t.id !== id));
      setTripDeleteConfirmId(null);
      if (activeTripId === id) {
        setActiveTripId(null);
        setActiveTripTitle("");
      }
    } catch { alert("Error deleting trip."); }
  };

  const exportToGoogleMaps = (trip) => {
    const stops = (trip.stops || []).sort((a, b) => a.stop_order - b.stop_order);
    if (stops.length < 2) return;

    const origin = `${stops[0].lat},${stops[0].lng}`;
    const destination = `${stops[stops.length - 1].lat},${stops[stops.length - 1].lng}`;
    const waypoints = stops.slice(1, -1).map(s => `${s.lat},${s.lng}`).join("|");

    let url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}`;
    if (waypoints) url += `&waypoints=${waypoints}`;
    url += `&travelmode=driving`;

    window.open(url, "_blank");
  };

  // ── Render ─────────────────────────────────────────────────────────────────

  const canSaveTrip = tripStops.filter(s => s.coordinates).length >= 2;

  return (
    <div style={{ position: "relative", height: "100vh", width: "100vw" }}>
      <style>
        {`
          @keyframes nav-spin {
            to { transform: rotate(360deg); }
          }
          .nav-spinner {
            animation: nav-spin 0.8s linear infinite;
          }
          /* Hide the Directions control's default A/B pin markers — we render our own */
          .mapboxgl-ctrl-directions .mapbox-directions-origin,
          .mapboxgl-ctrl-directions .mapbox-directions-destination,
          .mapbox-directions-waypoint {
            display: none !important;
          }
          .stop-dragging {
            background-color: #f0f4ff;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
          }
        `}
      </style>

      <div id="map" style={{ height: "100%", width: "100%" }} />

      {/* ── Left panel: Trip Planner ── */}
      <div
        style={{
          position: "absolute",
          top: "20px",
          left: "20px",
          zIndex: 10,
          width: "320px",
          backgroundColor: "white",
          padding: "16px",
          borderRadius: "12px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.2)",
        }}
      >
        <h2 style={{ marginTop: 0, marginBottom: "12px" }}>Trip Planner</h2>

        {/* Route summary — appears only after a route is calculated */}
        {routeDuration > 0 && (
          <div
            style={{
              backgroundColor: "#eff6ff",
              borderRadius: "8px",
              padding: "8px 12px",
              marginBottom: "12px",
              fontSize: "13px",
              fontWeight: "600",
              color: "#1e40af",
            }}
          >
            Estimated: {formatRouteDuration(routeDuration)} · {formatRouteDistance(routeDistance)}
          </div>
        )}

        <DragDropContext onDragEnd={handleStopDragEnd}>
          <Droppable droppableId="trip-stops">
            {(provided) => (
              <div ref={provided.innerRef} {...provided.droppableProps}>
                {tripStops.map((stop, index) => (
                  <Draggable key={`stop-${index}`} draggableId={`stop-${index}`} index={index}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        style={{
                          marginBottom: "10px",
                          backgroundColor: snapshot.isDragging ? "#f0f4ff" : "transparent",
                          borderRadius: "8px",
                          padding: snapshot.isDragging ? "4px" : "0",
                          boxShadow: snapshot.isDragging ? "0 4px 12px rgba(0,0,0,0.15)" : "none",
                          transition: "background-color 0.15s, box-shadow 0.15s",
                          ...provided.draggableProps.style,
                        }}
                      >
                        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                          {/* Letter circle — label matching map marker, also serves as drag handle */}
                          <div
                            {...provided.dragHandleProps}
                            style={{
                              width: "26px",
                              height: "26px",
                              borderRadius: "50%",
                              backgroundColor:
                                stop.type === "poi" ? "#f59e0b"
                                : index === 0 ? "#22c55e"
                                : index === tripStops.length - 1 ? "#ef4444"
                                : "#2563eb",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: "white",
                              fontSize: "12px",
                              fontWeight: "bold",
                              cursor: "grab",
                              userSelect: "none",
                              flexShrink: 0,
                            }}
                            title="Drag to reorder"
                          >
                            {String.fromCharCode(65 + index)}
                          </div>

                          <StopInput
                            value={stop.displayName}
                            placeholder={
                              index === 0
                                ? "Start location"
                                : index === tripStops.length - 1
                                ? "Destination"
                                : `Stop ${index}`
                            }
                            onChange={(val) => updateStopText(index, val)}
                            onSelect={(selected) => selectStop(index, selected)}
                          />

                          {tripStops.length > 2 && (
                            <button
                              onClick={() => removeStop(index)}
                              style={{
                                padding: "10px 12px",
                                border: "none",
                                borderRadius: "8px",
                                cursor: "pointer",
                                backgroundColor: "#eee",
                                flexShrink: 0,
                              }}
                            >
                              ✕
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>

        <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
          <button
            onClick={addStop}
            style={{
              flex: 1,
              padding: "10px",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              backgroundColor: "#e5e7eb",
              fontWeight: "bold",
            }}
          >
            + Add Stop
          </button>
          <button
            onClick={buildRoute}
            style={{
              flex: 1,
              padding: "10px",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              backgroundColor: "#2563eb",
              color: "white",
              fontWeight: "bold",
            }}
          >
            Route
          </button>
        </div>

        {/* My Trips button + dropdown */}
        <div ref={tripDropdownRef} style={{ position: "relative", marginTop: "10px" }}>
          <button
            onClick={() => {
              if (!showTripDropdown) fetchTrips();
              setShowTripDropdown(v => !v);
            }}
            style={{
              width: "100%", padding: "10px", border: "none", borderRadius: "8px",
              cursor: "pointer", backgroundColor: "#059669", color: "white",
              fontWeight: "bold", fontSize: "14px",
            }}
          >
            My Trips {showTripDropdown ? "▲" : "▼"}
          </button>

          {showTripDropdown && (
            <div style={{
              position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px",
              backgroundColor: "white", borderRadius: "8px",
              boxShadow: "0 4px 16px rgba(0,0,0,0.18)", zIndex: 9999,
              maxHeight: "300px", overflowY: "auto",
            }}>
              {loadingTrips ? (
                <div style={{ padding: "16px", textAlign: "center", fontSize: "13px", color: "#6b7280" }}>
                  Loading...
                </div>
              ) : userTrips.length === 0 ? (
                <div style={{ padding: "16px", textAlign: "center", fontSize: "13px", color: "#6b7280" }}>
                  No trips saved yet.
                </div>
              ) : (
                userTrips.map(trip => (
                  <div key={trip.id} style={{ borderBottom: "1px solid #f0f0f0" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "10px 14px" }}>
                      {/* Export to Google Maps */}
                      <button
                        onClick={(e) => { e.stopPropagation(); exportToGoogleMaps(trip); }}
                        style={{
                          background: "none", border: "1px solid #d1d5db", borderRadius: "6px",
                          padding: "4px 8px", cursor: "pointer", fontSize: "11px",
                          color: "#374151", flexShrink: 0, whiteSpace: "nowrap",
                        }}
                        title="Open in Google Maps"
                      >
                        🗺️ Maps
                      </button>

                      {/* Trip info — clickable to load */}
                      <div
                        onClick={() => loadTrip(trip)}
                        style={{ flex: 1, cursor: "pointer" }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#f0fdf4"}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                      >
                        <div style={{ fontWeight: "600", fontSize: "13px" }}>{trip.title}</div>
                        <div style={{ fontSize: "11px", color: "#6b7280", marginTop: "2px" }}>
                          {(trip.stops || []).length} stop{(trip.stops || []).length !== 1 ? "s" : ""}
                        </div>
                      </div>

                      {/* Delete X button */}
                      <button
                        onClick={(e) => { e.stopPropagation(); setTripDeleteConfirmId(trip.id); }}
                        style={{
                          background: "none", border: "none", color: "#ef4444",
                          cursor: "pointer", fontSize: "16px", fontWeight: "bold",
                          flexShrink: 0, padding: "0 4px",
                        }}
                        title="Delete trip"
                      >✕</button>
                    </div>

                    {/* Delete confirmation */}
                    {tripDeleteConfirmId === trip.id && (
                      <div style={{
                        padding: "8px 14px 12px", backgroundColor: "#fef2f2",
                        borderTop: "1px solid #fecaca",
                      }}>
                        <p style={{ fontSize: "12px", color: "#991b1b", margin: "0 0 8px" }}>
                          Delete "<strong>{trip.title}</strong>"?
                        </p>
                        <div style={{ display: "flex", gap: "6px" }}>
                          <button
                            onClick={() => deleteTrip(trip.id)}
                            style={{
                              padding: "4px 10px", borderRadius: "6px", border: "none",
                              backgroundColor: "#dc2626", color: "white", cursor: "pointer",
                              fontSize: "12px", fontWeight: "600",
                            }}
                          >Yes, delete</button>
                          <button
                            onClick={() => setTripDeleteConfirmId(null)}
                            style={{
                              padding: "4px 10px", borderRadius: "6px",
                              border: "1px solid #d1d5db", backgroundColor: "white",
                              cursor: "pointer", fontSize: "12px",
                            }}
                          >Cancel</button>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* My Itineraries button + dropdown */}
        <div ref={itineraryDropdownRef} style={{ position: "relative", marginTop: "10px" }}>
          <button
            onClick={() => {
              if (!showItineraryDropdown) fetchItineraries();
              setShowItineraryDropdown((v) => !v);
            }}
            style={{
              width: "100%",
              padding: "10px",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              backgroundColor: "#7c3aed",
              color: "white",
              fontWeight: "bold",
              fontSize: "14px",
            }}
          >
            My Itineraries {showItineraryDropdown ? "▲" : "▼"}
          </button>

          {showItineraryDropdown && (
            <div
              style={{
                position: "absolute",
                top: "100%",
                left: 0,
                right: 0,
                marginTop: "4px",
                backgroundColor: "white",
                borderRadius: "8px",
                boxShadow: "0 4px 16px rgba(0,0,0,0.18)",
                zIndex: 9999,
                maxHeight: "250px",
                overflowY: "auto",
              }}
            >
              {loadingItineraries ? (
                <div style={{ padding: "16px", textAlign: "center", fontSize: "13px", color: "#6b7280" }}>
                  Loading...
                </div>
              ) : userItineraries.length === 0 ? (
                <div style={{ padding: "16px", textAlign: "center", fontSize: "13px", color: "#6b7280" }}>
                  No saved itineraries.
                </div>
              ) : (
                userItineraries.map((it) => (
                  <div
                    key={it.id}
                    onClick={() => loadItinerary(it)}
                    style={{
                      padding: "10px 14px",
                      cursor: "pointer",
                      borderBottom: "1px solid #f0f0f0",
                      fontSize: "13px",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#f5f3ff")}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "white")}
                  >
                    <div style={{ fontWeight: "600" }}>{it.name}</div>
                    <div style={{ fontSize: "11px", color: "#6b7280", marginTop: "2px" }}>
                      {it.city || "No city"} · {(it.selected_pois || []).length} stop{(it.selected_pois || []).length !== 1 ? "s" : ""}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <button
          onClick={() => setPage("home")}
          style={{
            width: "100%",
            marginTop: "10px",
            padding: "10px",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            backgroundColor: "#111827",
            color: "white",
            fontWeight: "bold",
          }}
        >
          ← Back to Homepage
        </button>
      </div>

      {/* Save Trip button — positioned beside the top-left panel */}
      {canSaveTrip && (
        <button
          onClick={() => {
            const user_id = localStorage.getItem("user_id");
            if (!user_id) {
              alert("Please log in to save trips.");
              return;
            }
            fetchTrips();
            setNewTripTitle(activeTripId ? activeTripTitle : "");
            setOverwriteTargetId(null);
            setShowSavePopup(true);
          }}
          style={{
            position: "absolute",
            top: "20px",
            left: "356px",
            zIndex: 10,
            padding: "10px 16px",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            backgroundColor: "#2563eb",
            color: "white",
            fontWeight: "bold",
            fontSize: "13px",
            boxShadow: "0 2px 10px rgba(0,0,0,0.2)",
            whiteSpace: "nowrap",
          }}
        >
          Save Trip
        </button>
      )}

      {/* ── Right panel: Discover Stops (shown only after a route is built) ── */}
      {routeCoords.length > 0 && (
        <div
          style={{
            position: "absolute",
            top: "20px",
            right: "20px",
            zIndex: 10,
            width: "320px",
            backgroundColor: "white",
            borderRadius: "12px",
            boxShadow: "0 2px 10px rgba(0,0,0,0.2)",
            display: "flex",
            flexDirection: "column",
            maxHeight: "calc(100vh - 40px)",
          }}
        >
          {/* Panel header — always visible, click to collapse */}
          <div
            style={{
              padding: "14px 16px",
              borderBottom: panelOpen ? "1px solid #e5e7eb" : "none",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              cursor: "pointer",
              borderRadius: panelOpen ? "12px 12px 0 0" : "12px",
              userSelect: "none",
            }}
            onClick={() => setPanelOpen((v) => !v)}
          >
            <span style={{ fontWeight: "700", fontSize: "14px" }}>
              Discover Stops Along Your Route
            </span>
            <span style={{ fontSize: "12px", color: "#6b7280" }}>
              {panelOpen ? "▲" : "▼"}
            </span>
          </div>

          {/* Collapsible body */}
          {panelOpen && (
            <div
              style={{
                overflowY: "auto",
                padding: "14px 16px",
                display: "flex",
                flexDirection: "column",
                gap: "14px",
              }}
            >
              {/* Extra time budget slider */}
              <div>
                <label
                  style={{ fontSize: "13px", fontWeight: "600", display: "block", marginBottom: "6px" }}
                >
                  Extra Time Budget:{" "}
                  <span style={{ color: "#2563eb" }}>
                    {extraTimeHours % 1 === 0
                      ? `${extraTimeHours}.0 hrs`
                      : `${extraTimeHours} hrs`}
                  </span>
                </label>
                <input
                  type="range"
                  min={1}
                  max={10}
                  step={0.5}
                  value={extraTimeHours}
                  onChange={(e) => setExtraTimeHours(Number(e.target.value))}
                  style={{ width: "100%", accentColor: "#2563eb" }}
                />
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "10px",
                    color: "#9ca3af",
                    marginTop: "2px",
                  }}
                >
                  <span>1 hr</span>
                  <span>10 hrs</span>
                </div>
              </div>

              {/* Category filter checkboxes */}
              <div>
                <div style={{ fontSize: "13px", fontWeight: "600", marginBottom: "8px" }}>
                  Categories
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  {ALL_CATEGORIES.map((cat) => (
                    <label
                      key={cat}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        cursor: "pointer",
                        fontSize: "13px",
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checkedCats.includes(cat)}
                        onChange={() => toggleCategory(cat)}
                        style={{ accentColor: CATEGORY_COLORS[cat] || "#2563eb" }}
                      />
                      <CategoryBadge category={cat} />
                      <span>{cat}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Results area */}
              <div>
                <div
                  style={{
                    fontSize: "13px",
                    fontWeight: "600",
                    marginBottom: "8px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span>Nearby POIs</span>
                  {!loadingRecs && !recsError && recommendations.length > 0 && (
                    <span style={{ fontSize: "11px", color: "#6b7280", fontWeight: "400" }}>
                      {recommendations.length} found
                    </span>
                  )}
                </div>

                {/* Loading */}
                {loadingRecs && <Spinner />}

                {/* API error */}
                {!loadingRecs && recsError && (
                  <p
                    style={{
                      fontSize: "12px",
                      color: "#dc2626",
                      backgroundColor: "#fef2f2",
                      padding: "8px 10px",
                      borderRadius: "6px",
                      margin: 0,
                    }}
                  >
                    {recsError}
                  </p>
                )}

                {/* Guidance: no categories checked */}
                {!loadingRecs && !recsError && checkedCats.length === 0 && (
                  <p style={{ fontSize: "12px", color: "#6b7280", textAlign: "center", margin: 0 }}>
                    Select at least one category.
                  </p>
                )}

                {/* Empty results */}
                {!loadingRecs && !recsError && checkedCats.length > 0 && extraTimeHours > 0 &&
                  recommendations.length === 0 && (
                    <p style={{ fontSize: "12px", color: "#6b7280", textAlign: "center", margin: 0 }}>
                      No recommendations for your current filters. Try increasing your time budget.
                    </p>
                  )}

                {/* Results */}
                {!loadingRecs && !recsError &&
                  recommendations.map((poi) => (
                    <PoiCard key={poi.id} poi={poi} onAdd={addPoiToTrip} />
                  ))}
              </div>

              {/* Turn-by-turn directions — collapsible */}
              {directionsSteps.length > 0 && (
                <div style={{ borderTop: "1px solid #e5e7eb", paddingTop: "12px" }}>
                  <div
                    onClick={() => setDirectionsOpen((v) => !v)}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      cursor: "pointer",
                      userSelect: "none",
                    }}
                  >
                    <span style={{ fontSize: "13px", fontWeight: "600" }}>
                      Turn-by-Turn Directions
                    </span>
                    <span style={{ fontSize: "12px", color: "#6b7280" }}>
                      {directionsOpen ? "▲" : "▼"}
                    </span>
                  </div>

                  {directionsOpen && (
                    <div style={{ marginTop: "10px", display: "flex", flexDirection: "column", gap: "0" }}>
                      {directionsSteps.map((step, i) => (
                        <div
                          key={i}
                          style={{
                            display: "flex",
                            gap: "10px",
                            padding: "8px 0",
                            borderBottom: i < directionsSteps.length - 1 ? "1px solid #f0f0f0" : "none",
                            fontSize: "12px",
                          }}
                        >
                          <div
                            style={{
                              width: "22px",
                              height: "22px",
                              borderRadius: "50%",
                              backgroundColor: "#e5e7eb",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "10px",
                              fontWeight: "600",
                              color: "#374151",
                              flexShrink: 0,
                              marginTop: "1px",
                            }}
                          >
                            {i + 1}
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ color: "#111827", lineHeight: "1.4" }}>
                              {step.instruction}
                            </div>
                            <div style={{ color: "#9ca3af", fontSize: "11px", marginTop: "2px" }}>
                              {step.distance < 1000
                                ? `${Math.round(step.distance)}m`
                                : `${(step.distance / 1000).toFixed(1)}km`}
                              {" · "}
                              {step.duration < 60
                                ? `${Math.round(step.duration)}s`
                                : `${Math.round(step.duration / 60)} min`}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Save Trip popup */}
      {showSavePopup && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 9999,
          display: "flex", alignItems: "center", justifyContent: "center",
          backgroundColor: "rgba(0,0,0,0.4)",
        }}>
          <div style={{
            backgroundColor: "white", borderRadius: "12px", padding: "24px",
            width: "380px", boxShadow: "0 8px 30px rgba(0,0,0,0.2)", position: "relative",
          }}>
            {/* Close X */}
            <button
              onClick={() => setShowSavePopup(false)}
              style={{
                position: "absolute", top: "12px", right: "14px",
                background: "none", border: "none", fontSize: "18px",
                cursor: "pointer", color: "#6b7280",
              }}
            >×</button>

            <h3 style={{ margin: "0 0 16px", fontWeight: "700", fontSize: "16px" }}>Save Trip</h3>

            <label style={{ fontSize: "13px", fontWeight: "600", display: "block", marginBottom: "6px" }}>
              Trip Name
            </label>
            <input
              type="text"
              value={newTripTitle}
              onChange={(e) => setNewTripTitle(e.target.value)}
              placeholder="e.g. Summer Road Trip"
              style={{
                width: "100%", padding: "10px", borderRadius: "8px",
                border: "1px solid #d1d5db", fontSize: "14px", boxSizing: "border-box",
                marginBottom: "8px",
              }}
            />

            {/* Option to overwrite an existing trip */}
            {userTrips.length > 0 && (
              <div style={{ marginBottom: "12px" }}>
                <label style={{ fontSize: "12px", color: "#6b7280", display: "block", marginBottom: "4px" }}>
                  Or overwrite an existing trip:
                </label>
                <select
                  onChange={(e) => {
                    const selectedTrip = userTrips.find(t => t.id === parseInt(e.target.value));
                    if (selectedTrip) {
                      setNewTripTitle(selectedTrip.title);
                      setOverwriteTargetId(selectedTrip.id);
                    }
                  }}
                  defaultValue=""
                  style={{
                    width: "100%", padding: "8px", borderRadius: "8px",
                    border: "1px solid #d1d5db", fontSize: "13px",
                  }}
                >
                  <option value="" disabled>Select a trip to overwrite...</option>
                  {userTrips.map(t => (
                    <option key={t.id} value={t.id}>{t.title}</option>
                  ))}
                </select>
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "16px" }}>
              <button
                onClick={() => setShowSavePopup(false)}
                style={{
                  padding: "8px 16px", borderRadius: "8px", border: "1px solid #d1d5db",
                  backgroundColor: "white", cursor: "pointer", fontSize: "13px", fontWeight: "600",
                }}
              >Cancel</button>
              <button
                onClick={() => {
                  if (!newTripTitle.trim()) { alert("Enter a trip name."); return; }
                  if (overwriteTargetId && userTrips.find(t => t.id === overwriteTargetId)) {
                    saveTrip(newTripTitle.trim(), overwriteTargetId);
                  } else {
                    saveTrip(newTripTitle.trim(), null);
                  }
                }}
                style={{
                  padding: "8px 16px", borderRadius: "8px", border: "none",
                  backgroundColor: "#2563eb", color: "white", cursor: "pointer",
                  fontSize: "13px", fontWeight: "600",
                }}
              >Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Navigation;
