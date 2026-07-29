import React, { useState, useEffect } from "react"
import { getDistance } from "../../utils/distance"

import CitySelector from "./CitySelector"
import POICard from "./POICard"

function ExplorePOIs({ goToHome, goToNavigation, user }) {
  const [selectedCity, setSelectedCity] = useState("Toronto")
  const [cities, setCities] = useState([])
  const [pois, setPois] = useState([])
  const [selectedRadius, setSelectedRadius] = useState(10)
  const [maxDuration, setMaxDuration] = useState(180)

  const [userLocation, setUserLocation] = useState(null)
  const [locationError, setLocationError] = useState("")
  const [useLiveLocation, setUseLiveLocation] = useState(false)

  const [userPreferences, setUserPreferences] = useState([])
  const [userVibes, setUserVibes] = useState([])

  const DISTANCE_WEIGHT = 0.25
  const DURATION_WEIGHT = 0.15
  const RATING_WEIGHT = 0.25
  const PREFERENCE_WEIGHT = 0.35

  useEffect(() => {
    const fetchCities = async () => {
      try {
        const response = await fetch("/api/cities")
        const data = await response.json()

        if (data.success) {
          setCities(data.cities)

          if (data.cities.length > 0 && !data.cities.includes(selectedCity)) {
            setSelectedCity(data.cities[0])
          }
        }
      } catch (error) {
        console.error("Error fetching cities:", error)
      }
    }

    fetchCities()
  }, [])

  useEffect(() => {
    const fetchPOIs = async () => {
      if (!selectedCity) return

      try {
        const response = await fetch(`/api/pois?city=${encodeURIComponent(selectedCity)}`)
        const data = await response.json()
        setPois(Array.isArray(data) ? data : [])
      } catch (error) {
        console.error("Error fetching POIs:", error)
        setPois([])
      }
    }

    fetchPOIs()
  }, [selectedCity])

  useEffect(() => {
    const fetchPreferences = async () => {
      try {
        const user_id = localStorage.getItem("user_id")
        if (!user_id) {
          setUserPreferences([])
          return
        }

        const response = await fetch(`/api/preferences/${user_id}`)
        if (!response.ok) {
          setUserPreferences([])
          return
        }

        const data = await response.json()

        let prefs = data.preference_list || []
        if (typeof prefs === "string") {
          try {
            prefs = JSON.parse(prefs)
          } catch {
            prefs = []
          }
        }

        const normalizedPrefs = prefs.map((item) =>
          item === "Cafes" ? "Food and Drink" : item
        )

        setUserPreferences(normalizedPrefs)
      } catch (error) {
        console.error("Error fetching preferences:", error)
        setUserPreferences([])
      }
    }

    const handlePreferencesUpdated = (event) => {
      const updatedPrefs = Array.isArray(event.detail) ? event.detail : []
      setUserPreferences(updatedPrefs)
    }

    fetchPreferences()
    window.addEventListener("preferencesUpdated", handlePreferencesUpdated)

    return () => {
      window.removeEventListener("preferencesUpdated", handlePreferencesUpdated)
    }
  }, [])

  useEffect(() => {
    const user_id = localStorage.getItem("user_id")
    if (user_id) {
      fetch(`/api/vibes/${user_id}`)
        .then(r => r.json())
        .then(data => {
          let vibes = data.selected_vibe || []
          if (typeof vibes === "string") {
            try { vibes = JSON.parse(vibes) } catch (_) { vibes = vibes ? [vibes] : [] }
          }
          setUserVibes(Array.isArray(vibes) ? vibes : [])
        })
        .catch(() => setUserVibes([]))
    }
  }, [])

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported on this device. Showing city-based results instead.")
      setUseLiveLocation(false)
      setUserLocation(null)
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        })
        setLocationError("")
        setUseLiveLocation(true)
      },
      () => {
        setLocationError("Location access denied or unavailable. Showing city-based results instead.")
        setUseLiveLocation(false)
        setUserLocation(null)
      }
    )
  }

  const handleUseCityMode = () => {
    setUseLiveLocation(false)
    setLocationError("")
  }

  const cityCenter =
    pois.length > 0
      ? {
        lat: pois.reduce((sum, poi) => sum + Number(poi.lat), 0) / pois.length,
        lng: pois.reduce((sum, poi) => sum + Number(poi.lng), 0) / pois.length,
      }
      : null

  const center = useLiveLocation && userLocation ? userLocation : cityCenter

  const rankedPois = center
    ? pois
      .map((poi) => {
        const distance = getDistance(
          center.lat,
          center.lng,
          Number(poi.lat),
          Number(poi.lng)
        )

        const visitDurationMinutes = Number(poi.visitDuration) * 60
        const rating = poi.rating != null ? Number(poi.rating) : 0

        const normalizedCategory =
          poi.category === "Cafes" ? "Food and Drink" : poi.category

        const distanceScore =
          selectedRadius > 0
            ? Math.max(0, (selectedRadius - distance) / selectedRadius)
            : 0

        const durationScore =
          maxDuration > 0
            ? Math.max(0, (maxDuration - visitDurationMinutes) / maxDuration)
            : 0

        const ratingScore = rating / 5
        const preferenceScore = userPreferences.includes(normalizedCategory) ? 1 : 0

        const totalScore =
          distanceScore * DISTANCE_WEIGHT +
          durationScore * DURATION_WEIGHT +
          ratingScore * RATING_WEIGHT +
          preferenceScore * PREFERENCE_WEIGHT

        return {
          ...poi,
          visitDurationMinutes,
          distance,
          preferenceScore,
          totalScore,
        }
      })
      .filter(
        (poi) =>
          poi.distance <= selectedRadius &&
          poi.visitDurationMinutes <= maxDuration
      )
      .sort((a, b) => b.totalScore - a.totalScore)
        .filter((poi) => {
          if (userVibes.length === 0) return true
          let poiVibes = poi.vibe
          if (typeof poiVibes === "string") {
            try { poiVibes = JSON.parse(poiVibes) } catch (_) { poiVibes = [] }
          }
          if (!Array.isArray(poiVibes) || poiVibes.length === 0) return true
          return poiVibes.some(v => userVibes.includes(v))
        })
        .sort((a, b) => b.totalScore - a.totalScore)
    : []

  const durationPercent = ((maxDuration - 30) / (180 - 30)) * 100
  const radiusPercent = ((selectedRadius - 1) / (50 - 1)) * 100

  return (
    <section className="min-h-screen w-full bg-[radial-gradient(circle_at_top,#f8fbff_0%,#eef4ff_32%,#eef2ff_68%,#f8fafc_100%)] px-4 py-6">
      <div className="mx-auto max-w-[1120px]">
        <div className="overflow-hidden rounded-[28px] border border-white/70 bg-white/80 backdrop-blur-xl shadow-[0_24px_80px_rgba(15,23,42,0.10)]">
          <div className="relative overflow-hidden border-b border-white/10 bg-[linear-gradient(135deg,#0f172a_0%,#111827_35%,#172554_70%,#312e81_100%)] px-5 py-6 md:px-7 md:py-7">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(96,165,250,0.18),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(168,85,247,0.16),transparent_28%)]" />
            <div className="relative max-w-4xl">
              <div className="mb-4 flex flex-wrap items-center gap-3">

                <button
                  onClick={goToHome}
                  className="rounded-full flex gap-2 border border-white/15 bg-slate-100/50 px-3 py-1 font-semibold uppercase text-white/80 transition duration-200 hover:bg-white/20"
                >
                  <img src={`/images/chevron-left.svg`} alt={"back"} className="w-6 h-6" />
                  <p>Go Home</p>
                </button>

                <button
                  onClick={goToNavigation}
                  className="rounded-full border border-white/15 bg-slate-100/50 px-3 py-1 font-semibold uppercase text-white/80 transition duration-200 hover:bg-white/20"
                >
                  Map My Trip
                </button>

              </div>

              <h1 className="max-w-3xl text-2xl font-bold tracking-tight text-white md:text-4xl">
                Discover the best places in your next city
              </h1>

              <p className="mt-2 max-w-3xl text-xs leading-relaxed text-slate-300 md:text-sm">
                Browse curated points of interest based on your location, timing, and travel preferences.
              </p>
            </div>
          </div>

          <div className="px-5 py-5 md:px-7 md:py-6">
            <div className="flex flex-col gap-6">
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.6fr_0.8fr]">
                <CitySelector
                  cities={cities}
                  selectedCity={selectedCity}
                  setSelectedCity={setSelectedCity}
                />

                <button
                  onClick={useLiveLocation ? handleUseCityMode : handleUseMyLocation}
                  className={`rounded-[20px] px-5 py-3 text-base font-semibold text-white shadow-[0_14px_30px_rgba(59,130,246,0.18)] transition duration-200 hover:scale-[1.01] ${useLiveLocation
                      ? "bg-[linear-gradient(135deg,#334155_0%,#475569_100%)]"
                      : "bg-[linear-gradient(135deg,#2563eb_0%,#4338ca_100%)]"
                    }`}
                >
                  {useLiveLocation ? "Back to City Mode" : "Use My Location"}
                </button>
              </div>

              {locationError && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800">
                  {locationError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                <div className="rounded-[22px] border border-slate-200/80 bg-white p-4 shadow-sm">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-xl text-blue-700">
                        ⏱
                      </div>
                      <label className="text-xl font-semibold text-slate-900">
                        Max Visit Duration
                      </label>
                    </div>

                    <span className="rounded-full bg-blue-50 px-4 py-2 text-lg font-bold text-blue-700">
                      {maxDuration} min
                    </span>
                  </div>

                  <div className="relative h-6">
                    <div className="absolute top-1/2 h-4 w-full -translate-y-1/2 rounded-full bg-slate-100" />
                    <div
                      className="absolute top-1/2 h-4 -translate-y-1/2 rounded-full bg-[linear-gradient(90deg,#2563eb_0%,#4338ca_100%)]"
                      style={{ width: `${durationPercent}%` }}
                    />
                    <input
                      type="range"
                      min="30"
                      max="180"
                      step="15"
                      value={maxDuration}
                      onChange={(e) => setMaxDuration(Number(e.target.value))}
                      className="absolute top-0 left-0 h-6 w-full cursor-pointer appearance-none bg-transparent slider-premium"
                    />
                  </div>

                  <div className="mt-3 flex justify-between text-sm font-medium text-slate-400">
                    <span>30 min</span>
                    <span>180 min</span>
                  </div>
                </div>

                <div className="rounded-[22px] border border-slate-200/80 bg-white p-4 shadow-sm">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-xl text-blue-700">
                        📍
                      </div>
                      <label className="text-xl font-semibold text-slate-900">
                        Search Radius
                      </label>
                    </div>

                    <span className="rounded-full bg-blue-50 px-4 py-2 text-lg font-bold text-blue-700">
                      {selectedRadius} km
                    </span>
                  </div>

                  <div className="relative h-6">
                    <div className="absolute top-1/2 h-4 w-full -translate-y-1/2 rounded-full bg-slate-100" />
                    <div
                      className="absolute top-1/2 h-4 -translate-y-1/2 rounded-full bg-[linear-gradient(90deg,#2563eb_0%,#4338ca_100%)]"
                      style={{ width: `${radiusPercent}%` }}
                    />
                    <input
                      type="range"
                      min="1"
                      max="50"
                      step="1"
                      value={selectedRadius}
                      onChange={(e) => setSelectedRadius(Number(e.target.value))}
                      className="absolute top-0 left-0 h-6 w-full cursor-pointer appearance-none bg-transparent slider-premium"
                    />
                  </div>

                  <div className="mt-3 flex justify-between text-sm font-medium text-slate-400">
                    <span>1 km</span>
                    <span>50 km</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <span className="rounded-full bg-blue-50 px-4 py-2 text-base font-semibold text-blue-700">
                  ⏱ {maxDuration} min
                </span>
                <span className="rounded-full bg-blue-50 px-4 py-2 text-base font-semibold text-blue-700">
                  📍 {selectedRadius} km
                </span>
                {userPreferences.length > 0 && (
                  <span className="rounded-full bg-violet-50 px-4 py-2 text-base font-semibold text-violet-700">
                    Personalized
                  </span>
                )}
              </div>

              <div className="mt-2 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div className="flex items-start gap-4">
                  <div className="mt-1 text-4xl text-blue-700">📍</div>
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">
                      Results
                    </p>
                    <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
                      {useLiveLocation && userLocation
                        ? "Points of Interest Near You"
                        : `Points of Interest in ${selectedCity}`}
                    </h2>
                    <p className="mt-2 text-slate-500">
                      Refined around what fits best for this trip.
                    </p>
                  </div>
                </div>

                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
                  {rankedPois.length} found
                </span>
              </div>

              {rankedPois.length === 0 ? (
                <div className="rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-sm">
                  <h3 className="text-xl font-bold text-slate-900">No matching POIs found</h3>
                  <p className="mx-auto mt-3 max-w-xl text-slate-500">
                    Try increasing the radius, extending the visit duration, or switching to a different city.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                  {rankedPois.map((poi, index) => (
                    <POICard key={poi.id} poi={poi} rank={index + 1} user={user} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .slider-premium::-webkit-slider-thumb {
          appearance: none;
          width: 34px;
          height: 34px;
          border-radius: 9999px;
          background: white;
          border: 4px solid #1d4ed8;
          box-shadow: 0 8px 18px rgba(37, 99, 235, 0.18);
          cursor: pointer;
          margin-top: -9px;
        }

        .slider-premium::-moz-range-thumb {
          width: 34px;
          height: 34px;
          border-radius: 9999px;
          background: white;
          border: 4px solid #1d4ed8;
          box-shadow: 0 8px 18px rgba(37, 99, 235, 0.18);
          cursor: pointer;
        }

        .slider-premium::-webkit-slider-runnable-track {
          height: 16px;
          background: transparent;
        }

        .slider-premium::-moz-range-track {
          height: 16px;
          background: transparent;
        }
      `}</style>
    </section>
  )
}

export default ExplorePOIs