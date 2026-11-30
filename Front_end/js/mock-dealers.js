// ---------- SAMPLE DEALERS (only used until the backend is ready) ----------
// "cars" = the ids of the cars this dealer has (same ids as in mock-cars.js)
// lat = latitude, lng = longitude (where the pin goes on the map)

var mockDealers = [
  { id: "nile-motors",    name: "Nile Motors",       city: "Cairo",      area: "Nasr City",    address: "12 Abbas El Akkad St, Nasr City",     phone: "+20 100 000 0001", lat: 30.0561, lng: 31.3301,
    cars: ["toyota-yaris-2023", "suzuki-swift-2021", "nissan-sunny-2020", "hyundai-elantra-2022", "corolla-hybrid-2024"] },

  { id: "maadi-auto",     name: "Maadi Auto Center", city: "Cairo",      area: "Maadi",        address: "45 Road 9, Maadi",                    phone: "+20 100 000 0002", lat: 29.9602, lng: 31.2569,
    cars: ["hyundai-elantra-2022", "corolla-hybrid-2024", "kia-sportage-2023", "bmw-3-series-2022", "tesla-model-3-2023"] },

  { id: "new-cairo-cars", name: "New Cairo Cars",    city: "Cairo",      area: "New Cairo",    address: "90th Street, Fifth Settlement",       phone: "+20 100 000 0003", lat: 30.0074, lng: 31.4913,
    cars: ["kia-sportage-2023", "kia-carnival-2023", "tesla-model-3-2023", "bmw-3-series-2022", "land-cruiser-prado-2022", "toyota-hilux-2023"] },

  { id: "pyramids-auto",  name: "Pyramids Auto",     city: "Giza",       area: "6th of October", address: "Central Axis, 6th of October City", phone: "+20 100 000 0004", lat: 29.9285, lng: 30.9188,
    cars: ["toyota-yaris-2023", "nissan-sunny-2020", "toyota-hilux-2023", "kia-carnival-2023", "kia-sportage-2023"] },

  { id: "dokki-wheels",   name: "Dokki Wheels",      city: "Giza",       area: "Dokki",        address: "20 Tahrir St, Dokki",                 phone: "+20 100 000 0005", lat: 30.0384, lng: 31.2118,
    cars: ["suzuki-swift-2021", "hyundai-elantra-2022", "corolla-hybrid-2024", "land-cruiser-prado-2022"] },

  { id: "alex-auto",      name: "Alex Auto Gallery", city: "Alexandria", area: "Smouha",       address: "Fawzy Moaz St, Smouha",               phone: "+20 100 000 0006", lat: 31.2156, lng: 29.9553,
    cars: ["corolla-hybrid-2024", "kia-sportage-2023", "tesla-model-3-2023", "kia-carnival-2023", "toyota-yaris-2023"] },

  { id: "cornish-motors", name: "Corniche Motors",   city: "Alexandria", area: "Corniche",     address: "El Gaish Rd, Corniche",               phone: "+20 100 000 0007", lat: 31.2400, lng: 29.9700,
    cars: ["bmw-3-series-2022", "land-cruiser-prado-2022", "toyota-hilux-2023", "hyundai-elantra-2022", "suzuki-swift-2021"] },

  { id: "delta-cars",     name: "Delta Cars",        city: "Mansoura",   address: "El Gomhoria St, Mansoura", area: "Downtown",         phone: "+20 100 000 0008", lat: 31.0409, lng: 31.3785,
    cars: ["toyota-yaris-2023", "nissan-sunny-2020", "suzuki-swift-2021", "toyota-hilux-2023", "hyundai-elantra-2022"] }
];