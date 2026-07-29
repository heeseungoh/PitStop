import React from "react"

function CitySelector({ cities, selectedCity, setSelectedCity }) {
  return (
    <div className="rounded-[28px] border border-slate-200 bg-white px-6 py-4 shadow-sm transition duration-200 hover:bg-slate-200 outline-none hover:cursor-pointer">
      <div className="relative">
        <div className="hover:cursor-pointer pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-3xl text-slate-400">
          📍
        </div>

        <select
          className="w-full appearance-none bg-transparent pl-12 pr-12 text-2xl font-medium text-black "
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value)}
        >
          {cities.map((city, index) => (
            <option key={index} value={city}>
              {city}
            </option>
          ))}
        </select>

        <div className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-slate-400">
          <svg
            className="h-7 w-7"
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M5 7.5L10 12.5L15 7.5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </div>
  )
}

export default CitySelector