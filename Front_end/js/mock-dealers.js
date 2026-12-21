// =========================================================
// REAL SHOWROOMS IN EGYPT (from OpenStreetMap, December 2026)
// Used until GET /api/showrooms answers. Backend team: this list is a good
// starting point for the Showrooms seed data.
//
// Data (c) OpenStreetMap contributors, licence ODbL:
//   https://www.openstreetmap.org/copyright
// Each place links back to its OpenStreetMap page ("osm").
//
// IMPORTANT: these are real official brand dealers / service centres, but
// OpenStreetMap does not say which exact models are in stock. We match a
// car to a showroom by BRAND (a Toyota dealer is shown for Toyota cars).
// The page tells the user to call and check before going.
//
// type: "showroom" (sells cars) or "service" (official service centre)
// =========================================================

var mockDealers = [
  // ---------- CAIRO ----------
  { id: "osm-w250642030", name: "Toyota New Cairo", brands: ["Toyota"], type: "showroom", city: "Cairo", area: "New Cairo (Mirage City)",
    address: "The Ring Road, Mirage City, New Cairo", phone: "", website: "", lat: 30.02942, lng: 31.40486, osm: "way/250642030" },

  { id: "osm-n11832855910", name: "Toyota Madinaty", brands: ["Toyota"], type: "showroom", city: "Cairo", area: "Madinaty",
    address: "Cairo - Suez Road, Madinaty", phone: "", website: "", lat: 30.10451, lng: 31.60255, osm: "node/11832855910" },

  { id: "osm-n13326611795", name: "Toyota Al Nasr Road", brands: ["Toyota"], type: "showroom", city: "Cairo", area: "Maadi",
    address: "Al Nasr Road, El Maadi El Gadida", phone: "", website: "", lat: 29.99349, lng: 31.28280, osm: "node/13326611795" },

  { id: "osm-n5246516323", name: "Toyota (El Demerdash)", brands: ["Toyota"], type: "showroom", city: "Cairo", area: "El Demerdash",
    address: "Al Mostashfa Al Yonany Street, El Demerdash", phone: "", website: "", lat: 30.06333, lng: 31.28164, osm: "node/5246516323" },

  { id: "osm-n13334195571", name: "Kia Maadi", brands: ["Kia"], type: "showroom", city: "Cairo", area: "Maadi",
    address: "Abrag Othman Street, Maadi", phone: "", website: "", lat: 29.96674, lng: 31.24767, osm: "node/13334195571" },

  { id: "osm-n2211000046", name: "KIA Motors", brands: ["Kia"], type: "showroom", city: "Cairo", area: "El Maadi El Gadida",
    address: "Al Laslky Street, El Maadi El Gadida", phone: "", website: "", lat: 29.97029, lng: 31.27908, osm: "node/2211000046" },

  { id: "osm-n2228492230", name: "El Massoud (Hyundai)", brands: ["Hyundai"], type: "showroom", city: "Cairo", area: "El Maadi El Gadida",
    address: "Al Laslky Street, El Maadi El Gadida", phone: "", website: "", lat: 29.97228, lng: 31.28002, osm: "node/2228492230" },

  { id: "osm-n2211034091", name: "Nissan Al Laslky", brands: ["Nissan"], type: "showroom", city: "Cairo", area: "El Maadi El Gadida",
    address: "Al Laslky Street, El Maadi El Gadida", phone: "", website: "", lat: 29.97195, lng: 31.27984, osm: "node/2211034091" },

  { id: "osm-n9347409721", name: "Renault Ring Road", brands: ["Renault"], type: "showroom", city: "Cairo", area: "Nasr City (Palm City)",
    address: "The Ring Road, Palm City, Nasr City", phone: "", website: "https://www.renault.com.eg", lat: 29.98213, lng: 31.36094, osm: "node/9347409721" },

  { id: "osm-w213132513", name: "Bavarian Auto - BMW Center Kattameya", brands: ["BMW"], type: "showroom", city: "Cairo", area: "Kattameya",
    address: "The Ring Road, Kattameya", phone: "", website: "", lat: 29.98102, lng: 31.33817, osm: "way/213132513" },

  { id: "osm-n10210504041", name: "German Union For Trading - BMW", brands: ["BMW"], type: "showroom", city: "Cairo", area: "Nasr City",
    address: "Mohamed Al Fateh Karim Street, Nasr City", phone: "", website: "", lat: 30.07712, lng: 31.34018, osm: "node/10210504041" },

  { id: "osm-n11832855909", name: "MG Motor Madinaty", brands: ["MG"], type: "showroom", city: "Cairo", area: "Madinaty",
    address: "Cairo - Suez Road, Madinaty", phone: "", website: "", lat: 30.10471, lng: 31.60254, osm: "node/11832855909" },

  // ---------- GIZA ----------
  { id: "osm-n3323245669", name: "Kia Meet Okba", brands: ["Kia"], type: "showroom", city: "Giza", area: "Meet Okba",
    address: "Ahmed Orabi Street, Meet Okba", phone: "", website: "", lat: 30.06315, lng: 31.20636, osm: "node/3323245669" },

  { id: "osm-n8554217968", name: "Nissan Motor Egypt", brands: ["Nissan"], type: "showroom", city: "Giza", area: "6th of October",
    address: "22 Street 11, Industrial Area 3, 6th of October", phone: "+20 2 3531 5200", website: "https://en.nissan.com.eg", lat: 29.92832, lng: 30.88021, osm: "node/8554217968" },

  { id: "osm-n14122359566", name: "MG Motor (El Masria Auto)", brands: ["MG"], type: "showroom", city: "Giza", area: "Kom al Akhdar",
    address: "Al Mansoureya Road, Kom al Akhdar", phone: "16424", website: "https://www.mgmotor.com.eg", hours: "Every day 10:00 - 22:00", lat: 29.98954, lng: 31.13717, osm: "node/14122359566" },

  { id: "osm-n987944938", name: "Toyota Abu Rawash", brands: ["Toyota"], type: "service", city: "Giza", area: "Sheikh Zayed",
    address: "Taksim Street, Abu Rawash, Sheikh Zayed", phone: "", website: "", lat: 30.07840, lng: 31.05011, osm: "node/987944938" },

  { id: "osm-n13566406901", name: "EiM Renault Agency", brands: ["Renault"], type: "service", city: "Giza", area: "Sheikh Zayed",
    address: "Abou Rawash Road, Sheikh Zayed", phone: "16202", website: "", lat: 30.08484, lng: 31.03318, osm: "node/13566406901" },

  // ---------- ALEXANDRIA ----------
  { id: "osm-n7077803885", name: "Renault & Kia Service Center", brands: ["Renault", "Kia"], type: "service", city: "Alexandria", area: "Borg El Arab road",
    address: "Cairo - Alexandria Desert Road, Bringi Maryut", phone: "", website: "", lat: 31.06859, lng: 29.82083, osm: "node/7077803885" },

  // ---------- RED SEA (HURGHADA) ----------
  { id: "osm-n13091860640", name: "Abaza Auto Trading", brands: ["MG"], type: "showroom", city: "Hurghada", area: "Sakkala",
    address: "Al Nasr Street, Sakkala", phone: "", website: "https://abaza-auto.com/", lat: 27.18458, lng: 33.82209, osm: "node/13091860640" },

  { id: "osm-w1454381537", name: "El Masria Auto (Nissan)", brands: ["Nissan"], type: "showroom", city: "Hurghada", area: "Industrial Area",
    address: "The Ring Road, Industrial Area", phone: "", website: "", lat: 27.22113, lng: 33.78309, osm: "way/1454381537" },

  // ---------- LUXOR ----------
  { id: "osm-n8789827703", name: "Renault Kia Luxor", brands: ["Renault", "Kia"], type: "showroom", city: "Luxor", area: "Old Karnak",
    address: "Al Sayed Youssef Street, Old Karnak", phone: "", website: "", lat: 25.71056, lng: 32.64902, osm: "node/8789827703" }
];


// does this showroom (probably) have this car?
// - if the backend says which cars it has (cars / showroom_cars), use that
// - otherwise match by brand
function showroomHasCar(showroom, car) {
  if (!car) return true;
  if (showroom.cars && showroom.cars.length) {
    return showroom.cars.map(String).indexOf(String(car.id)) !== -1;
  }
  const brands = (showroom.brands || []).map(b => String(b).toLowerCase());
  return brands.indexOf(String(car.brand || "").toLowerCase()) !== -1;
}
