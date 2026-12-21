// =========================================================
// SAMPLE CARS (used until the backend sends real cars)
// The field names match what the backend should send, so the
// pages do not need to change when we switch to the database.
// =========================================================
// body: "sedan" | "hatchback" | "suv" | "pickup" | "van"
// mileage in km, consumption in L/100km (or kWh/100km for electric)
// price in Egyptian pounds (EGP). These are rough sample prices, not real offers.

var mockCars = [
  { id: "toyota-yaris-2023", brand: "Toyota", model: "Yaris", name: "Toyota Yaris", year: 2023, condition: "new", price: 1150000,
    seats: 5, fuel: "petrol", transmission: "automatic", body: "hatchback", color: "#d8262f", mileage: 0,
    engine: "1.5L 4-cylinder", horsepower: 106, consumption: 5.2, usage: ["city"], strengths: ["fuel_economy", "low_maintenance"],
    description: "A small, easy car that is cheap to run and simple to park. A smart first car for city life." },

  { id: "suzuki-swift-2021", brand: "Suzuki", model: "Swift", name: "Suzuki Swift", year: 2021, condition: "used", price: 650000,
    seats: 5, fuel: "petrol", transmission: "manual", body: "hatchback", color: "#f2b705", mileage: 48000,
    engine: "1.2L 4-cylinder", horsepower: 83, consumption: 4.9, usage: ["city"], strengths: ["fuel_economy", "low_maintenance"],
    description: "Light, fun to drive and very cheap to keep. Great value for short daily trips." },

  { id: "nissan-sunny-2020", brand: "Nissan", model: "Sunny", name: "Nissan Sunny", year: 2020, condition: "used", price: 550000,
    seats: 5, fuel: "petrol", transmission: "manual", body: "sedan", color: "#9aa3ad", mileage: 72000,
    engine: "1.5L 4-cylinder", horsepower: 98, consumption: 6.1, usage: ["city", "work"], strengths: ["low_maintenance", "fuel_economy"],
    description: "A roomy and dependable sedan with cheap spare parts. A favourite for work and family use." },

  { id: "renault-logan-2022", brand: "Renault", model: "Logan", name: "Renault Logan", year: 2022, condition: "used", price: 620000,
    seats: 5, fuel: "petrol", transmission: "manual", body: "sedan", color: "#3b4a5a", mileage: 31000,
    engine: "1.6L 4-cylinder", horsepower: 102, consumption: 6.4, usage: ["city", "work"], strengths: ["low_maintenance", "comfort"],
    description: "Simple, tough and spacious with a big boot. Built to handle rough roads and busy streets." },

  { id: "hyundai-elantra-2022", brand: "Hyundai", model: "Elantra", name: "Hyundai Elantra", year: 2022, condition: "used", price: 1050000,
    seats: 5, fuel: "petrol", transmission: "automatic", body: "sedan", color: "#1f3f8f", mileage: 26000,
    engine: "1.6L 4-cylinder", horsepower: 126, consumption: 6.0, usage: ["city", "highway"], strengths: ["comfort", "fuel_economy"],
    description: "Modern design, a quiet cabin and plenty of tech for the price. Comfortable on long drives." },

  { id: "corolla-hybrid-2024", brand: "Toyota", model: "Corolla Hybrid", name: "Toyota Corolla Hybrid", year: 2024, condition: "new", price: 1850000,
    seats: 5, fuel: "hybrid", transmission: "automatic", body: "sedan", color: "#e8e8ea", mileage: 0,
    engine: "1.8L Hybrid", horsepower: 138, consumption: 4.3, usage: ["city", "highway"], strengths: ["fuel_economy", "low_maintenance", "safety"],
    description: "Very low fuel use, a strong safety rating and Toyota reliability in one quiet sedan." },

  { id: "kia-sportage-2023", brand: "Kia", model: "Sportage", name: "Kia Sportage", year: 2023, condition: "new", price: 1950000,
    seats: 5, fuel: "petrol", transmission: "automatic", body: "suv", color: "#2d6a4f", mileage: 0,
    engine: "1.6L Turbo", horsepower: 177, consumption: 7.4, usage: ["highway", "offroad"], strengths: ["comfort", "safety"],
    description: "A stylish family SUV with a high seating position, a large screen and lots of safety features." },

  { id: "hyundai-tucson-2024", brand: "Hyundai", model: "Tucson Hybrid", name: "Hyundai Tucson Hybrid", year: 2024, condition: "new", price: 2400000,
    seats: 5, fuel: "hybrid", transmission: "automatic", body: "suv", color: "#7a8691", mileage: 0,
    engine: "1.6L Turbo Hybrid", horsepower: 226, consumption: 5.6, usage: ["city", "highway"], strengths: ["fuel_economy", "comfort", "safety"],
    description: "A roomy SUV that uses as little fuel as a small car. Smooth, quiet and full of tech." },

  { id: "mg-zs-ev-2023", brand: "MG", model: "ZS EV", name: "MG ZS EV", year: 2023, condition: "new", price: 1600000,
    seats: 5, fuel: "electric", transmission: "automatic", body: "suv", color: "#0e9aa7", mileage: 0,
    engine: "Electric motor, 72 kWh", horsepower: 174, consumption: 17.8, usage: ["city"], strengths: ["fuel_economy", "low_maintenance"],
    description: "An affordable electric SUV with about 440 km of range. No fuel costs and very little servicing." },

  { id: "bmw-3-series-2022", brand: "BMW", model: "3 Series", name: "BMW 3 Series", year: 2022, condition: "used", price: 3400000,
    seats: 5, fuel: "petrol", transmission: "automatic", body: "sedan", color: "#111827", mileage: 22000,
    engine: "2.0L Turbo", horsepower: 255, consumption: 7.1, usage: ["highway"], strengths: ["performance", "comfort"],
    description: "The classic sports sedan: sharp handling, strong engine and a premium cabin." },

  { id: "toyota-hilux-2023", brand: "Toyota", model: "Hilux", name: "Toyota Hilux", year: 2023, condition: "new", price: 2250000,
    seats: 5, fuel: "diesel", transmission: "manual", body: "pickup", color: "#f1f1f1", mileage: 0,
    engine: "2.4L Diesel", horsepower: 148, consumption: 8.0, usage: ["work", "offroad"], strengths: ["low_maintenance", "performance"],
    description: "A nearly unbreakable pickup truck. Carries heavy loads and handles any road." },

  { id: "kia-carnival-2023", brand: "Kia", model: "Carnival", name: "Kia Carnival", year: 2023, condition: "new", price: 3100000,
    seats: 7, fuel: "diesel", transmission: "automatic", body: "van", color: "#5b5f97", mileage: 0,
    engine: "2.2L Diesel", horsepower: 199, consumption: 7.9, usage: ["highway", "work"], strengths: ["comfort", "safety"],
    description: "Seven real seats, sliding doors and huge space. The best choice for big families." },

  { id: "tesla-model-3-2023", brand: "Tesla", model: "Model 3", name: "Tesla Model 3", year: 2023, condition: "new", price: 3300000,
    seats: 5, fuel: "electric", transmission: "automatic", body: "sedan", color: "#c8102e", mileage: 0,
    engine: "Dual electric motors", horsepower: 346, consumption: 14.9, usage: ["city", "highway"], strengths: ["performance", "safety", "fuel_economy"],
    description: "Very fast, very safe and cheap to charge. Long range and regular software updates." },

  { id: "land-cruiser-prado-2022", brand: "Toyota", model: "Land Cruiser Prado", name: "Toyota Land Cruiser Prado", year: 2022, condition: "used", price: 5800000,
    seats: 7, fuel: "diesel", transmission: "automatic", body: "suv", color: "#2b2b2b", mileage: 35000,
    engine: "2.8L Diesel", horsepower: 201, consumption: 8.7, usage: ["offroad", "highway"], strengths: ["safety", "comfort", "performance"],
    description: "A true 4x4 with seven seats. Comfortable on the highway and unstoppable in the desert." }
];

// sentences used to build the "why this car" lists
var usageText = {
  city: "Easy to drive and park in the city.",
  highway: "Comfortable and stable on highways.",
  offroad: "Capable on rough, off-road ground.",
  work: "Practical and reliable for work."
};

var priorityText = {
  fuel_economy: "Strong fuel economy.",
  comfort: "A comfortable ride.",
  performance: "Great performance.",
  safety: "Strong safety record.",
  low_maintenance: "Low maintenance costs."
};




// =========================================================
// PHOTOS (Wikimedia Commons, free to use with credit)
// The backend should send  image_url  for every car instead.
// [file name on Commons, photographer, licence]
// =========================================================
var carPhotos = {
  "toyota-yaris-2023":       ["Toyota Yaris 2020 (XP210, Japan) front view.jpg", "Andra Febrian", "CC BY-SA 4.0"],
  "suzuki-swift-2021":       ["2022 Suzuki Swift 1.2 GLX Automatic in Pure White, front right.jpg", "Mr.choppers", "CC BY-SA 3.0"],
  "nissan-sunny-2020":       ["Nissan Sunny XL sedan, front view.jpg", "EurovisionNim", "CC BY-SA 4.0"],
  "renault-logan-2022":      ["2021 Dacia Logan III (front angle view).jpg", "ROCostiTheBunnyCZ", "CC BY-SA 4.0"],
  "hyundai-elantra-2022":    ["2021 Hyundai Elantra Limited in Quartz White, front right.jpg", "Mr.choppers", "CC BY-SA 3.0"],
  "corolla-hybrid-2024":     ["2021 Toyota Corolla Ascent Sport Hybrid front.jpg", "LuvsMG481", "CC BY-SA 4.0"],
  "kia-sportage-2023":       ["2023 Kia Sportage (NQ5) in White, front left.jpg", "Benespit", "CC BY-SA 4.0"],
  "hyundai-tucson-2024":     ["Hyundai Tucson (NX4) 1X7A0424.jpg", "Alexander Migl", "CC BY-SA 4.0"],
  "mg-zs-ev-2023":           ["MG ZS EV Facelift 1X7A5867.jpg", "Alexander Migl", "CC BY-SA 4.0"],
  "bmw-3-series-2022":       ["BMW 320i M Sport (G20) front.jpg", "Tokumeigakarinoaoshima", "CC BY-SA 4.0"],
  "toyota-hilux-2023":       ["Toyota Hilux Rogue 2nd facelift 2020 front.jpg", "EurovisionNim", "CC BY-SA 4.0"],
  "kia-carnival-2023":       ["2023 Kia Carnival LX, front right, 02-06-2023.jpg", "MercurySable99", "CC BY-SA 4.0"],
  "tesla-model-3-2023":      ["Tesla Model 3 (2023) IMG 9488 (cropped).jpg", "Alexander-93", "CC BY-SA 4.0"],
  "land-cruiser-prado-2022": ["Toyota Land Cruiser Prado J150 3.0 VX 2022 (2).jpg", "Ethan Llamas", "CC BY-SA 4.0"]
};

mockCars.forEach(function (car) {
  var photo = carPhotos[car.id];
  if (photo) {
    car.image = "https://commons.wikimedia.org/wiki/Special:FilePath/" + encodeURIComponent(photo[0]) + "?width=640";
    car.imageCredit = {
      author: photo[1],
      license: photo[2],
      url: "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(photo[0].replace(/ /g, "_"))
    };
  }
});


// =========================================================
// WEIGHTED RECOMMENDATION (the same idea the backend uses)
// Only used when POST /api/recommendations does not answer.
//
//   Score = sum of ( weight x match )   with match between 0 and 1
//
// Hard rules (car is removed): price over budget, too few seats.
// "a" is the profile built by quiz.js from the answers.
// =========================================================
var RECOMMEND_WEIGHTS = {
  budget: 0.25,
  body: 0.15,
  fuel: 0.10,
  transmission: 0.10,
  performance: 0.10,
  safety: 0.10,
  comfort: 0.10,
  usage: 0.10   // maintenance & usage
};

var CATEGORY_NAMES = {
  budget: "Budget", body: "Body type", fuel: "Fuel type", transmission: "Transmission",
  performance: "Performance", safety: "Safety", comfort: "Comfort & technology", usage: "Maintenance & usage"
};

// turn "city" or ["city", "work"] into a clean list ("any" = no preference)
function toList(value) {
  var list = Array.isArray(value) ? value : (value === undefined || value === null ? [] : [value]);
  return list.filter(function (v) { return v !== "any" && v !== ""; });
}

function mockRecommend(a, limit) {
  limit = limit || 3;
  var cars = getAllCars();   // from common.js (sample cars + showroom listings)
  var bodies = toList(a.body);
  var fuels = toList(a.fuel);
  var priorities = toList(a.priorities);
  var usages = toList(a.usage);
  var bodyNames = { sedan: "sedan", hatchback: "hatchback", suv: "SUV", pickup: "pickup", van: "van" };
  var scored = [];

  cars.forEach(function (car) {
    // ---- hard rules ----
    if (car.price > a.budget_max) return;
    if (car.seats < (a.seats || 1)) return;

    var match = {};
    var reasons = [];
    var has = function (strength) { return car.strengths.indexOf(strength) !== -1; };

    // budget: inside the budget = good, using more of it = a bit better
    match.budget = 0.7 + 0.3 * (car.price / a.budget_max);
    reasons.push("Fits your budget: " + formatPrice(car.price) + " of your " + formatPrice(a.budget_max) + ".");

    // body type
    if (bodies.length === 0) {
      match.body = 1;
    } else if (bodies.indexOf(car.body) !== -1) {
      match.body = 1;
      reasons.push("It is a " + bodyNames[car.body] + ", the type you wanted.");
    } else {
      match.body = 0;
    }

    // fuel (and fuel economy if that is a priority)
    if (fuels.length === 0) {
      match.fuel = priorities.indexOf("fuel_economy") !== -1 ? (has("fuel_economy") ? 1 : 0.5) : 1;
    } else {
      match.fuel = fuels.indexOf(car.fuel) !== -1 ? 1 : 0;
      if (match.fuel) reasons.push("Runs on " + car.fuel + ", as you wanted.");
    }
    if (priorities.indexOf("fuel_economy") !== -1 && has("fuel_economy")) {
      reasons.push(priorityText.fuel_economy);
    }

    // transmission
    if (!a.transmission || a.transmission === "any") {
      match.transmission = 1;
    } else {
      match.transmission = a.transmission === car.transmission ? 1 : 0;
      if (match.transmission) reasons.push("It is " + car.transmission + ", as you wanted.");
    }

    // performance / safety / comfort: 1 if wanted and strong, 0.3 if wanted and weak, 0.8 if not asked
    function priorityMatch(key, strong) {
      if (priorities.indexOf(key) === -1) return 0.8;
      if (strong) {
        reasons.push(priorityText[key]);
        return 1;
      }
      return 0.3;
    }
    match.performance = priorityMatch("performance", has("performance") || (a.min_hp && car.horsepower >= a.min_hp));
    match.safety = priorityMatch("safety", has("safety"));
    match.comfort = priorityMatch("comfort", has("comfort"));

    // maintenance & usage
    var usageHit = usages.length === 0 || usages.some(function (u) { return car.usage.indexOf(u) !== -1; });
    match.usage = usageHit ? 1 : 0.5;
    if (usageHit && usages.length) {
      usages.forEach(function (u) { if (car.usage.indexOf(u) !== -1 && usageText[u]) reasons.push(usageText[u]); });
    }
    if (priorities.indexOf("low_maintenance") !== -1) {
      match.usage = (match.usage + (has("low_maintenance") ? 1 : 0.3)) / 2;
      if (has("low_maintenance")) reasons.push(priorityText.low_maintenance);
    }

    // add it all up
    var total = 0;
    var breakdown = [];
    Object.keys(RECOMMEND_WEIGHTS).forEach(function (key) {
      total += RECOMMEND_WEIGHTS[key] * match[key];
      breakdown.push({ category: CATEGORY_NAMES[key], weight: RECOMMEND_WEIGHTS[key], match: Math.round(match[key] * 100) / 100 });
    });

    // new / used is not in the weights: a car that does not match loses 15%
    if (a.condition && a.condition !== "any") {
      if (a.condition === car.condition) {
        reasons.push("It is " + car.condition + ", as you wanted.");
      } else {
        total *= 0.85;
      }
    }

    reasons.push("Seats " + car.seats + ", enough for your passengers.");

    var result = Object.assign({}, car);
    result.score = Math.round(total * 100);
    result.reasons = reasons.filter(function (r, i) { return reasons.indexOf(r) === i; }).slice(0, 5);
    result.breakdown = breakdown;
    scored.push(result);
  });

  scored.sort(function (x, y) { return y.score - x.score; });
  return scored.slice(0, limit);
}
