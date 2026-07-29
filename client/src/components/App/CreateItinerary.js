import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { getDistance } from "../../utils/distance";

const MAPBOX_TOKEN = process.env.REACT_APP_MAPBOX_TOKEN;

const ALL_CATEGORIES = ["Food and Drink", "Nature Spots", "Landmarks", "Hikes", "Museums"];

const CATEGORY_EMOJI = {
  "Food and Drink": "🍽️",
  "Nature Spots": "🌳",
  "Landmarks": "🗼",
  "Hikes": "🥾",
  "Museums": "🏛️",
};

const CITY_CENTERS = {
  Toronto: [43.6532, -79.3832],
  Ottawa: [45.4215, -75.6972],
  Waterloo: [43.4643, -80.5204],
  Hamilton: [43.2557, -79.8711],
  Kingston: [44.2312, -76.4860],
  London: [42.9849, -81.2453],
  "Niagara Falls": [43.0896, -79.0849],
  Mississauga: [43.5890, -79.6441],
  Barrie: [44.3894, -79.6903],
  Sudbury: [46.4917, -80.9930],
  Muskoka: [44.9000, -79.3000],
  "Thunder Bay": [48.3809, -89.2477],
  Peterborough: [44.3001, -78.3198],
};

// ── Address Autocomplete ──────────────────────────────────────────────────────

function AddressInput({ value, placeholder, onChange, onSelect }) {
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const debounceRef = useRef(null);
  const abortRef = useRef(null);
  const wrapperRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    return () => {
      clearTimeout(debounceRef.current);
      if (abortRef.current) abortRef.current.abort();
    };
  }, []);

  const fetchSuggestions = useCallback((query) => {
    if (abortRef.current) abortRef.current.abort();
    if (!query || query.trim().length < 2) {
      setSuggestions([]);
      setOpen(false);
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;

    const url =
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json` +
      `?access_token=${MAPBOX_TOKEN}&country=ca&types=address,place,poi&limit=5`;

    fetch(url, { signal: controller.signal })
      .then((r) => r.json())
      .then((data) => {
        const features = data.features || [];
        setSuggestions(features);
        setOpen(features.length > 0);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setSuggestions([]);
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

  const handleSelect = (feature) => {
    const [lng, lat] = feature.center;
    onSelect(feature.place_name, [lng, lat]);
    setSuggestions([]);
    setOpen(false);
  };

  return (
    <div ref={wrapperRef} className="relative">
      <input
        type="text"
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        autoComplete="off"
        className="border border-gray-300 p-2 rounded w-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {open && suggestions.length > 0 && (
        <ul className="absolute z-50 w-full bg-white border border-gray-200 rounded shadow-lg mt-1 max-h-48 overflow-y-auto">
          {suggestions.map((feature) => (
            <li
              key={feature.id}
              onMouseDown={() => handleSelect(feature)}
              className="px-3 py-2 text-sm cursor-pointer hover:bg-blue-50 border-b border-gray-100 last:border-0"
            >
              {feature.place_name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

function CreateItinerary({ goToHome }) {
  const [name, setName] = useState("");
  const [filterCity, setFilterCity] = useState(""); // display filter only, not a required field
  const [startAddress, setStartAddress] = useState("");
  const [startCoords, setStartCoords] = useState(null);
  const [endAddress, setEndAddress] = useState("");
  const [endCoords, setEndCoords] = useState(null);

  const [cities, setCities] = useState([]);
  const [pois, setPois] = useState([]);
  const [selectedPoiIds, setSelectedPoiIds] = useState([]); // ordered array for stop_order
  const [checkedCats, setCheckedCats] = useState([...ALL_CATEGORIES]);
  const [userVibes, setUserVibes] = useState([]);
  const [sortBy, setSortBy] = useState("city_center");
  const [poisLoaded, setPoisLoaded] = useState(false);
  const [loadingPois, setLoadingPois] = useState(false);

  const [savedItineraries, setSavedItineraries] = useState([]);
  const [showPopup, setShowPopup] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [editingItineraryId, setEditingItineraryId] = useState(null);

  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Fetch cities on mount
  useEffect(() => {
    fetch("/api/cities")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && Array.isArray(data.cities)) {
          setCities(data.cities);
        } else if (Array.isArray(data)) {
          setCities(data);
        }
      })
      .catch(() => { });
  }, []);

  useEffect(() => {
    const user_id = localStorage.getItem("user_id");
    if (!user_id) {
      setSavedItineraries([]);
      setEditingItineraryId(null);
    }
  }, []);

  // Fetch user vibes on mount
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

  // City dropdown is now purely a filter — no state clearing on change
  const handleCityChange = (e) => {
    setFilterCity(e.target.value);
  };

  // Always fetch ALL POIs; city filter is applied client-side
  const findPois = async () => {
    if (!startCoords) return;
    setLoadingPois(true);
    try {
      const data = await fetch("/api/pois").then((r) => r.json());
      setPois(Array.isArray(data) ? data : []);
      setPoisLoaded(true);
    } catch {
      setPois([]);
      setPoisLoaded(true);
    } finally {
      setLoadingPois(false);
    }
  };

  const toggleCat = (cat) => {
    setCheckedCats((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const togglePoi = (id) => {
    setSelectedPoiIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // Filter + sort POIs — includes city filter
  const filteredPois = pois
    .filter((p) => checkedCats.includes(p.category))
    .filter((p) => !filterCity || p.city === filterCity)
    .filter((p) => {
      if (userVibes.length === 0) return true;
      let poiVibes = p.vibe;
      if (typeof poiVibes === "string") {
        try { poiVibes = JSON.parse(poiVibes); } catch (_) { poiVibes = []; }
      }
      if (!Array.isArray(poiVibes) || poiVibes.length === 0) return true;
      return poiVibes.some(v => userVibes.includes(v));
    })
    .sort((a, b) => {
      if (sortBy === "city_center") {
        const center = CITY_CENTERS[filterCity];
        if (!center) return 0;
        const da = getDistance(center[0], center[1], parseFloat(a.lat), parseFloat(a.lng));
        const db_ = getDistance(center[0], center[1], parseFloat(b.lat), parseFloat(b.lng));
        return da - db_;
      }
      if (sortBy === "start" && startCoords) {
        const da = getDistance(startCoords[1], startCoords[0], parseFloat(a.lat), parseFloat(a.lng));
        const db_ = getDistance(startCoords[1], startCoords[0], parseFloat(b.lat), parseFloat(b.lng));
        return da - db_;
      }
      if (sortBy === "end" && endCoords) {
        const da = getDistance(endCoords[1], endCoords[0], parseFloat(a.lat), parseFloat(a.lng));
        const db_ = getDistance(endCoords[1], endCoords[0], parseFloat(b.lat), parseFloat(b.lng));
        return da - db_;
      }
      if (sortBy === "visitDuration") {
        return parseFloat(a.visitDuration || 0) - parseFloat(b.visitDuration || 0);
      }
      if (sortBy === "rating") {
        return parseFloat(b.rating || 0) - parseFloat(a.rating || 0);
      }
      return 0;
    });

  // Auto-determine city label from selected POIs (most-represented city wins;
  // ties broken by whichever city has a POI closest to the start location)
  const autoCity = useMemo(() => {
    if (selectedPoiIds.length === 0) return "";
    const selectedPoisFull = pois.filter((p) => selectedPoiIds.includes(p.id));
    const cityCounts = {};
    selectedPoisFull.forEach((p) => {
      cityCounts[p.city] = (cityCounts[p.city] || 0) + 1;
    });
    const maxCount = Math.max(...Object.values(cityCounts), 0);
    const topCities = Object.keys(cityCounts).filter((c) => cityCounts[c] === maxCount);
    if (topCities.length <= 1) return topCities[0] || "";
    if (!startCoords) return topCities[0];
    let closest = topCities[0];
    let closestDist = Infinity;
    topCities.forEach((c) => {
      selectedPoisFull
        .filter((p) => p.city === c)
        .forEach((p) => {
          const dist = getDistance(
            startCoords[1], startCoords[0],
            parseFloat(p.lat), parseFloat(p.lng)
          );
          if (dist < closestDist) { closestDist = dist; closest = c; }
        });
    });
    return closest;
  }, [selectedPoiIds, pois, startCoords]);

  const handleSave = async () => {
    setErrorMsg("");
    setSuccessMsg("");
    const user_id = localStorage.getItem("user_id");

    if (!user_id) { setErrorMsg("Please log in to save itineraries."); return; }
    if (!name.trim()) { setErrorMsg("Itinerary name is required."); return; }
    if (!startCoords) { setErrorMsg("Start location with coordinates is required."); return; }
    if (selectedPoiIds.length === 0) { setErrorMsg("Select at least one POI."); return; }

    const selected_pois = selectedPoiIds.map((poi_id, i) => ({ poi_id, stop_order: i + 1 }));

    const body = {
      user_id: parseInt(user_id),
      name: name.trim(),
      city: autoCity,
      start_address: startAddress,
      start_lat: startCoords[1],
      start_lng: startCoords[0],
      end_address: endAddress || null,
      end_lat: endCoords ? endCoords[1] : null,
      end_lng: endCoords ? endCoords[0] : null,
      selected_pois,
    };

    try {
      let res;
      if (editingItineraryId) {
        res = await fetch(`/api/itineraries/${editingItineraryId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
      } else {
        res = await fetch("/api/itineraries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
      }
      const data = await res.json();
      if (!data.success) { setErrorMsg("Failed to save. Please try again."); return; }

      setSuccessMsg(editingItineraryId ? "Itinerary updated!" : "Itinerary saved!");
      setName("");
      setFilterCity("");
      setStartAddress("");
      setStartCoords(null);
      setEndAddress("");
      setEndCoords(null);
      setPois([]);
      setPoisLoaded(false);
      setSelectedPoiIds([]);
      setEditingItineraryId(null);
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch {
      setErrorMsg("Error saving itinerary. Please try again.");
    }
  };

  const openPopup = async () => {
    setShowPopup(true);
    const user_id = localStorage.getItem("user_id");
    if (!user_id) return;
    try {
      const data = await fetch(`/api/itineraries/${user_id}`).then((r) => r.json());
      setSavedItineraries(Array.isArray(data) ? data : []);
    } catch {
      setSavedItineraries([]);
    }
  };

  const handleDelete = async (id) => {
    try {
      await fetch(`/api/itineraries/${id}`, { method: "DELETE" });
      setSavedItineraries((prev) => prev.filter((it) => it.id !== id));
      setDeleteConfirmId(null);
    } catch {
      alert("Error deleting itinerary.");
    }
  };

  const handleEdit = async (itinerary) => {
    setShowPopup(false);
    setName(itinerary.name);
    setFilterCity(itinerary.city || "");
    setStartAddress(itinerary.start_address || "");
    setStartCoords(
      itinerary.start_lat && itinerary.start_lng
        ? [parseFloat(itinerary.start_lng), parseFloat(itinerary.start_lat)]
        : null
    );
    setEndAddress(itinerary.end_address || "");
    setEndCoords(
      itinerary.end_lat && itinerary.end_lng
        ? [parseFloat(itinerary.end_lng), parseFloat(itinerary.end_lat)]
        : null
    );
    setSelectedPoiIds(
      (itinerary.selected_pois || [])
        .sort((a, b) => a.stop_order - b.stop_order)
        .map((sp) => sp.poi_id)
    );
    setEditingItineraryId(itinerary.id);

    // Load ALL POIs so the user can pick from any city
    setLoadingPois(true);
    try {
      const data = await fetch("/api/pois").then((r) => r.json());
      setPois(Array.isArray(data) ? data : []);
      setPoisLoaded(true);
    } catch {
      setPois([]);
      setPoisLoaded(true);
    } finally {
      setLoadingPois(false);
    }
  };

  return (
    <div class="flex items-center justify-center bg-slate-100 w-screen h-screen">
      <div className="bg-white p-6 rounded-xl shadow-lg mb-8 w-[1000px]">
        {goToHome && (
          <button
            onClick={goToHome}
            className="mb-4 px-4 py-2 bg-gray-900 text-white font-bold rounded-lg hover:bg-gray-700 transition text-sm"
          >
            ← Back to Homepage
          </button>
        )}
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">
            {editingItineraryId ? "Edit Itinerary" : "Create Day Itinerary"}
          </h2>
          <button
            onClick={openPopup}
            className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-200 transition"
          >
            My Itineraries
          </button>
        </div>

        {/* Name */}
        <div className="mb-4">
          <label className="block text-sm font-semibold mb-1">Itinerary Name</label>
          <input
            type="text"
            placeholder="e.g. Weekend in Waterloo"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border border-gray-300 p-2 rounded w-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Start / End */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
          <div>
            <label className="block text-sm font-semibold mb-1">Start Location *</label>
            <AddressInput
              value={startAddress}
              placeholder="Search start address..."
              onChange={(val) => { setStartAddress(val); setStartCoords(null); }}
              onSelect={(name, coords) => { setStartAddress(name); setStartCoords(coords); }}
            />
            {startCoords && (
              <p className="text-xs text-green-600 mt-1">✓ Location confirmed</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">End Location (optional)</label>
            <AddressInput
              value={endAddress}
              placeholder="Search end address..."
              onChange={(val) => { setEndAddress(val); setEndCoords(null); }}
              onSelect={(name, coords) => { setEndAddress(name); setEndCoords(coords); }}
            />
            {endCoords && (
              <p className="text-xs text-green-600 mt-1">✓ Location confirmed</p>
            )}
          </div>
        </div>

        {/* Find POIs Button */}
        <button
          onClick={findPois}
          disabled={!startCoords || loadingPois}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold mb-1 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-700 transition"
        >
          {loadingPois ? "Loading..." : "Find me POIs!"}
        </button>
        {!startCoords && (
          <p className="text-xs text-gray-400 mb-4">Enter a confirmed start location first.</p>
        )}
        {startCoords && !poisLoaded && <div className="mb-4" />}

        {/* POI Filters + Sort — only shown after POIs are loaded */}
        {poisLoaded && (
          <>
            {/* Filter row: city + sort */}
            <div className="flex flex-wrap gap-3 mb-3 items-center">
              <span className="text-sm font-semibold text-gray-700">Filter by City:</span>
              <select
                value={filterCity}
                onChange={handleCityChange}
                className="border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Cities</option>
                {cities.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              <span className="text-sm font-semibold text-gray-700 ml-2">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="city_center" disabled={!filterCity}>
                  Distance from city centre{!filterCity ? " (select a city)" : ""}
                </option>
                <option value="start">Distance from start</option>
                <option value="end" disabled={!endCoords}>
                  Distance from end{!endCoords ? " (set end location)" : ""}
                </option>
                <option value="visitDuration">Visit duration</option>
                <option value="rating">Rating</option>
              </select>
            </div>

            {/* Category checkboxes */}
            <div className="flex flex-wrap gap-3 mb-4 items-center">
              <span className="text-sm font-semibold text-gray-700">Categories:</span>
              {ALL_CATEGORIES.map((cat) => (
                <label key={cat} className="flex items-center gap-1 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checkedCats.includes(cat)}
                    onChange={() => toggleCat(cat)}
                    className="accent-blue-600"
                  />
                  <span>{CATEGORY_EMOJI[cat]} {cat}</span>
                </label>
              ))}
            </div>

            {/* POI Grid */}
            <div
              className="grid grid-cols-3 gap-3 mb-4 overflow-y-auto pr-1"
              style={{ maxHeight: "500px" }}
            >
              {filteredPois.length === 0 ? (
                <div className="col-span-3 text-center text-gray-500 py-8 text-sm">
                  No POIs found for the selected filters.
                </div>
              ) : (
                filteredPois.map((poi) => {
                  const selected = selectedPoiIds.includes(poi.id);
                  return (
                    <div
                      key={poi.id}
                      onClick={() => togglePoi(poi.id)}
                      className={`p-3 rounded-lg border-2 cursor-pointer transition select-none ${selected
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200 bg-gray-50 hover:border-gray-300"
                        }`}
                    >
                      <div className="text-2xl mb-1">{CATEGORY_EMOJI[poi.category] || "📍"}</div>
                      <p className="font-bold text-sm leading-snug">{poi.name}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{poi.category}</p>
                      {(() => {
                        let poiVibes = poi.vibe;
                        if (typeof poiVibes === "string") {
                          try { poiVibes = JSON.parse(poiVibes); } catch (_) { poiVibes = []; }
                        }
                        if (!Array.isArray(poiVibes) || poiVibes.length === 0) return null;
                        return (
                          <div className="flex flex-wrap gap-1 mt-0.5">
                            {poiVibes.map(v => (
                              <span key={v} className="text-[9px] font-semibold text-purple-600 bg-purple-100 rounded px-1">
                                {v}
                              </span>
                            ))}
                          </div>
                        );
                      })()}
                      {poi.visitDuration != null && (
                        <p className="text-xs text-gray-400 mt-0.5">~{parseFloat(poi.visitDuration).toFixed(1)}h visit</p>
                      )}
                      {poi.rating != null && (
                        <p className="text-xs text-yellow-500 mt-1 font-medium">
                          ★ {parseFloat(poi.rating).toFixed(1)}
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {selectedPoiIds.length > 0 && (
              <p className="text-sm text-blue-600 mb-1 font-medium">
                {selectedPoiIds.length} POI{selectedPoiIds.length !== 1 ? "s" : ""} selected
              </p>
            )}
          </>
        )}

        {/* Auto-detected city label */}
        {selectedPoiIds.length > 0 && (
          <p className="text-sm text-gray-500 mb-3">
            City label: <span className="font-semibold">{autoCity || "—"}</span>
          </p>
        )}

        {/* Messages */}
        {errorMsg && <p className="text-red-600 text-sm mb-3">{errorMsg}</p>}
        {successMsg && <p className="text-green-600 text-sm mb-3">{successMsg}</p>}

        {/* Save Button */}
        <button
          onClick={handleSave}
          className="bg-blue-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          {editingItineraryId ? "Update Itinerary" : "Save Itinerary"}
        </button>

        {editingItineraryId && (
          <button
            onClick={() => {
              setEditingItineraryId(null);
              setName("");
              setFilterCity("");
              setStartAddress("");
              setStartCoords(null);
              setEndAddress("");
              setEndCoords(null);
              setPois([]);
              setPoisLoaded(false);
              setSelectedPoiIds([]);
              setErrorMsg("");
            }}
            className="ml-3 text-sm text-gray-500 hover:text-gray-700 underline"
          >
            Cancel edit
          </button>
        )}

        {/* My Itineraries Popup */}
        {showPopup && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4 p-6 max-h-[80vh] flex flex-col">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold">My Itineraries</h3>
                <button
                  onClick={() => { setShowPopup(false); setDeleteConfirmId(null); }}
                  className="text-gray-400 hover:text-gray-600 text-xl font-bold"
                >
                  ×
                </button>
              </div>

              <div className="overflow-y-auto flex-1">
                {savedItineraries.length === 0 ? (
                  <p className="text-gray-500 text-sm text-center py-8">No itineraries saved yet.</p>
                ) : (
                  savedItineraries.map((it) => (
                    <div key={it.id} className="border rounded-lg p-4 mb-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-semibold">{it.name}</p>
                          <p className="text-sm text-gray-500">{it.city}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            {(it.selected_pois || []).length} stop{(it.selected_pois || []).length !== 1 ? "s" : ""} •{" "}
                            {new Date(it.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex gap-2 ml-3">
                          <button
                            onClick={() => handleEdit(it)}
                            className="bg-blue-600 text-white text-xs px-3 py-1 rounded hover:bg-blue-700"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(it.id)}
                            className="text-red-500 hover:text-red-700 text-lg font-bold leading-none"
                            title="Delete"
                          >
                            ✕
                          </button>
                        </div>
                      </div>

                      {deleteConfirmId === it.id && (
                        <div className="mt-3 bg-red-50 border border-red-200 rounded p-3">
                          <p className="text-sm text-red-700 mb-2">
                            Are you sure you want to delete <strong>{it.name}</strong>?
                          </p>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleDelete(it.id)}
                              className="bg-red-600 text-white text-xs px-3 py-1 rounded hover:bg-red-700"
                            >
                              Yes, delete
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(null)}
                              className="border border-gray-300 text-xs px-3 py-1 rounded hover:bg-gray-100"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

              <button
                onClick={() => { setShowPopup(false); setDeleteConfirmId(null); }}
                className="mt-4 border border-gray-300 px-4 py-2 rounded-lg text-sm hover:bg-gray-100 transition"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>

  );
}

export default CreateItinerary;
