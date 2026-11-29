// ---------- SAMPLE CARS (only used until the backend is ready) ----------
// The real cars will come from the database. These are placeholder values.
// The field names match what the backend should send, so results.js
// does not need to change when we switch.

var mockCars = [
  { id: "toyota-yaris-2023",     name: "Toyota Yaris",           year: 2023, condition: "new",  price: 17000, seats: 5, fuel: "petrol",   transmission: "automatic", usage: ["city"],                    strengths: ["fuel_economy", "low_maintenance"] },
  { id: "suzuki-swift-2021",     name: "Suzuki Swift",           year: 2021, condition: "used", price: 9500,  seats: 5, fuel: "petrol",   transmission: "manual",    usage: ["city"],                    strengths: ["fuel_economy", "low_maintenance"] },
  { id: "nissan-sunny-2020",     name: "Nissan Sunny",           year: 2020, condition: "used", price: 8000,  seats: 5, fuel: "petrol",   transmission: "manual",    usage: ["city", "work"],            strengths: ["low_maintenance", "fuel_economy"] },
  { id: "hyundai-elantra-2022",  name: "Hyundai Elantra",        year: 2022, condition: "used", price: 19000, seats: 5, fuel: "petrol",   transmission: "automatic", usage: ["city", "highway"],         strengths: ["comfort", "fuel_economy"] },
  { id: "corolla-hybrid-2024",   name: "Toyota Corolla Hybrid",  year: 2024, condition: "new",  price: 29000, seats: 5, fuel: "hybrid",   transmission: "automatic", usage: ["city", "highway"],         strengths: ["fuel_economy", "low_maintenance", "safety"] },
  { id: "kia-sportage-2023",     name: "Kia Sportage",           year: 2023, condition: "new",  price: 31000, seats: 5, fuel: "petrol",   transmission: "automatic", usage: ["highway", "offroad"],      strengths: ["comfort", "safety"] },
  { id: "bmw-3-series-2022",     name: "BMW 3 Series",           year: 2022, condition: "used", price: 35000, seats: 5, fuel: "petrol",   transmission: "automatic", usage: ["highway"],                 strengths: ["performance", "comfort"] },
  { id: "toyota-hilux-2023",     name: "Toyota Hilux",           year: 2023, condition: "new",  price: 36000, seats: 5, fuel: "diesel",   transmission: "manual",    usage: ["work", "offroad"],         strengths: ["low_maintenance", "performance"] },
  { id: "kia-carnival-2023",     name: "Kia Carnival",           year: 2023, condition: "new",  price: 38000, seats: 7, fuel: "diesel",   transmission: "automatic", usage: ["highway", "work"],         strengths: ["comfort", "safety"] },
  { id: "tesla-model-3-2023",    name: "Tesla Model 3",          year: 2023, condition: "new",  price: 42000, seats: 5, fuel: "electric", transmission: "automatic", usage: ["city", "highway"],         strengths: ["performance", "safety", "fuel_economy"] },
  { id: "land-cruiser-prado-2022", name: "Toyota Land Cruiser Prado", year: 2022, condition: "used", price: 58000, seats: 7, fuel: "diesel", transmission: "automatic", usage: ["offroad", "highway"],  strengths: ["safety", "comfort", "performance"] }
];

// words used to build the "why this car" sentences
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


// ---------- SIMPLE SCORING (a copy of what the backend will do) ----------
// 1. filter: budget and seats must fit
// 2. points: usage 30, priority 30, fuel 10, gearbox 10, budget 20
// 3. sort and keep the top 3
function mockRecommend(a) {
  var scored = [];

  for (var i = 0; i < mockCars.length; i++) {
    var car = mockCars[i];

    // must-have rules: too expensive or too small = out
    if (car.price > a.budget_max) continue;
    if (car.seats < a.seats) continue;

    // does it match the "nice to have" answers?
    var fuelOk = (a.fuel === "any" || a.fuel === car.fuel);
    var gearOk = (a.transmission === "any" || a.transmission === car.transmission);
    var condOk = (a.condition === "any" || a.condition === car.condition);

    var points = 0;
    var reasons = [];

    // budget (a car that uses more of the budget scores a bit higher)
    points += 20 * (car.price / a.budget_max);
    reasons.push("Fits your budget: $" + car.price.toLocaleString() +
                 " is under your $" + a.budget_max.toLocaleString() + " limit.");

    // usage
    if (car.usage.indexOf(a.usage) !== -1) {
      points += 30;
      reasons.push(usageText[a.usage]);
    }

    // priority
    if (car.strengths.indexOf(a.priority) !== -1) {
      points += 30;
      reasons.push(priorityText[a.priority]);
    }

    // fuel
    if (a.fuel === "any") {
      points += 5;
    } else if (fuelOk) {
      points += 10;
      reasons.push("Runs on " + car.fuel + ", as you wanted.");
    }

    // transmission
    if (a.transmission === "any") {
      points += 5;
    } else if (gearOk) {
      points += 10;
      reasons.push("It is an " + car.transmission + " car, as you wanted.");
    }

    // seats
    reasons.push("Seats " + car.seats + ", enough for your passengers.");

    scored.push({
      car: car,
      strict: (fuelOk && gearOk && condOk),
      points: points,
      reasons: reasons
    });
  }

  // cars that match every answer come first, then the best points
  scored.sort(function (x, y) {
    if (x.strict !== y.strict) {
      return x.strict ? -1 : 1;
    }
    return y.points - x.points;
  });

  // build the final list in the same shape the API will return
  var results = [];
  for (var j = 0; j < scored.length && j < 3; j++) {
    var item = scored[j];
    results.push({
      id: item.car.id,
      name: item.car.name,
      year: item.car.year,
      condition: item.car.condition,
      price: item.car.price,
      seats: item.car.seats,
      fuel: item.car.fuel,
      transmission: item.car.transmission,
      score: Math.min(100, Math.round(item.points)),
      reasons: item.reasons.slice(0, 4)
    });
  }
  return results;
}
