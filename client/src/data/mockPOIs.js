const mockPOIs = [
  // Toronto
  {
    id: 1,
    name: "CN Tower",
    city: "Toronto",
    neighborhood: "Downtown",
    rating: 4.7,
    category: "Landmarks",
    vibe: "Energetic",
    visitDuration: 120,
    lat: 43.6426,
    lng: -79.3871,
    openingHours: {
      monday: { open: "10:00", close: "23:00" },
      tuesday: { open: "10:00", close: "23:00" },
      wednesday: { open: "10:00", close: "23:00" },
      thursday: { open: "10:00", close: "23:00" },
      friday: { open: "10:00", close: "23:00" },
      saturday: { open: "10:00", close: "23:00" },
      sunday: { open: "10:00", close: "23:00" }
    }
  },
  {
    id: 2,
    name: "High Park",
    city: "Toronto",
    neighborhood: "West End",
    rating: 4.5,
    category: "Nature Spots",
    vibe: "Chill",
    visitDuration: 90,
    lat: 43.6465,
    lng: -79.4637,
    openingHours: {
      monday: { open: "6:00", close: "23:00" },
      tuesday: { open: "6:00", close: "23:00" },
      wednesday: { open: "6:00", close: "23:00" },
      thursday: { open: "6:00", close: "23:00" },
      friday: { open: "6:00", close: "23:00" },
      saturday: { open: "6:00", close: "23:00" },
      sunday: { open: "6:00", close: "23:00" }
    }
  },
  {
    id: 3,
    name: "Kensington Market",
    city: "Toronto",
    neighborhood: "Downtown",
    rating: 4.6,
    category: "Cafes",
    vibe: "Energetic",
    visitDuration: 60,
    lat: 43.6544,
    lng: -79.4000,
    openingHours: {
      monday: { open: "10:00", close: "18:00" },
      tuesday: { open: "10:00", close: "18:00" },
      wednesday: { open: "10:00", close: "18:00" },
      thursday: { open: "10:00", close: "18:00" },
      friday: { open: "10:00", close: "18:00" },
      saturday: { open: "10:00", close: "18:00" },
      sunday: { open: "10:00", close: "18:00" }
    }
  },
  {
    id: 4,
    name: "Casa Loma",
    city: "Toronto",
    neighborhood: "Midtown",
    rating: 4.4,
    category: "Museums",
    vibe: "Romantic",
    visitDuration: 120,
    lat: 43.6780,
    lng: -79.4094,
    openingHours: {
      monday: { open: "9:30", close: "17:00" },
      tuesday: { open: "9:30", close: "17:00" },
      wednesday: { open: "9:30", close: "17:00" },
      thursday: { open: "9:30", close: "17:00" },
      friday: { open: "9:30", close: "17:00" },
      saturday: { open: "9:30", close: "17:00" },
      sunday: { open: "9:30", close: "17:00" }
    }
  },

  // Mississauga
  {
    id: 5,
    name: "Square One",
    city: "Mississauga",
    neighborhood: "City Centre",
    rating: 4.5,
    category: "Cafes",
    vibe: "Energetic",
    visitDuration: 90,
    lat: 43.5890,
    lng: -79.6441,
    openingHours: {
      monday: { open: "10:00", close: "21:00" },
      tuesday: { open: "10:00", close: "21:00" },
      wednesday: { open: "10:00", close: "21:00" },
      thursday: { open: "10:00", close: "21:00" },
      friday: { open: "10:00", close: "21:00" },
      saturday: { open: "11:00", close: "19:00" },
      sunday: { open: "11:00", close: "19:00" }
    }
  },
  {
    id: 6,
    name: "Port Credit",
    city: "Mississauga",
    neighborhood: "Port Credit",
    rating: 4.6,
    category: "Nature Spots",
    vibe: "Chill",
    visitDuration: 60,
    lat: 43.5480,
    lng: -79.5850,
    openingHours: {
      monday: { open: "7:00", close: "23:00" },
      tuesday: { open: "7:00", close: "23:00" },
      wednesday: { open: "7:00", close: "23:00" },
      thursday: { open: "7:00", close: "23:00" },
      friday: { open: "7:00", close: "23:00" },
      saturday: { open: "7:00", close: "23:00" },
      sunday: { open: "7:00", close: "23:00" }
    }
  },
  {
    id: 7,
    name: "Rattray Marsh",
    city: "Mississauga",
    neighborhood: "Clarkson",
    rating: 4.7,
    category: "Nature Spots",
    vibe: "Adventurous",
    visitDuration: 75,
    lat: 43.5146,
    lng: -79.6152,
    openingHours: {
      monday: { open: "8:00", close: "17:00" },
      tuesday: { open: "8:00", close: "17:00" },
      wednesday: { open: "8:00", close: "17:00" },
      thursday: { open: "8:00", close: "17:00" },
      friday: { open: "8:00", close: "17:00" },
      saturday: { open: "8:00", close: "17:00" },
      sunday: { open: "8:00", close: "17:00" }
    }
  },
  {
    id: 8,
    name: "Kariya Park",
    city: "Mississauga",
    neighborhood: "City Centre",
    rating: 4.3,
    category: "Nature Spots",
    vibe: "Chill",
    visitDuration: 45,
    lat: 43.5920,
    lng: -79.6330,
    openingHours: {
      monday: { open: "9:00", close: "23:00" },
      tuesday: { open: "9:00", close: "23:00" },
      wednesday: { open: "9:00", close: "23:00" },
      thursday: { open: "9:00", close: "23:00" },
      friday: { open: "9:00", close: "23:00" },
      saturday: { open: "9:00", close: "23:00" },
      sunday: { open: "9:00", close: "23:00" }
    }
  }
]

export default mockPOIs