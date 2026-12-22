
const CATEGORY_FIELDS = {
  body: "body_type",
  body_type: "body_type",
  fuel: "fuel_type",
  fuel_type: "fuel_type",
  transmission: "transmission",
  seats: "seats",
  brand_origin: "brand_origin",
  origin: "brand_origin",
  fuel_economy: "fuel_economy",
  safety: "safety",
  comfort: "comfort",
  performance: "performance",
  low_maintenance: "low_maintenance",
  year: "year",
  model_year: "year",
};

const BUDGET_CATEGORIES = new Set([
  "budget",
  "price",
  "price_range",
  "budget_range",
]);

const MIN_VALID_PRICE = 10000;
const MIN_VALID_YEAR = 1950;
const MAX_VALID_YEAR = 2026;

// Only explicitly known locations are included.
// General governorate/region names are intentionally excluded.
const CITY_LOCATIONS = {
  cairo: new Set([
    "cairo",
    "tagamo3 new cairo",
    "nasr city",
    "heliopolis",
    "maadi",
    "al shorouk",
    "helwan",
    "mokattam",
    "shobra",
    "madinaty",
    "ain shams",
    "sheraton",
    "badr city",
    "el salam city",
    "el marg",
    "el manial",
    "zamalek",
    "el katameya",
    "new administrative capital",
  ]),

  giza: new Set([
    "giza",
    "6 oct",
    "sheikh zayed city",
    "el haram",
    "pyramids gardens",
    "mohandessin",
    "dokki",
    "hadayek october",
    "imbaba",
    "warraq",
    "saft el laban",
    "kerdasa",
  ]),

  alexandria: new Set([
    "alexandria",
    "agamy",
    "abu qir",
    "borg el arab",
    "amreya",
  ]),

  mansoura: new Set([
    "mansoura",
  ]),

  hurghada: new Set([
    "hurghada",
  ]),

  luxor: new Set([
    "luxor",
  ]),
};

function normalize(value) {
  return String(value ?? "")
    .toLowerCase()
    .trim()
    .replace(/[_-]+/g, " ")
    .replace(/[^a-z0-9. ]/g, " ")
    .replace(/\s+/g, " ");
}

export function getValidCarYear(car) {
  const year = Number(car.year);

  if (
    Number.isInteger(year) &&
    year >= MIN_VALID_YEAR &&
    year <= MAX_VALID_YEAR
  ) {
    return year;
  }

  const match = String(car.title ?? "").match(/\b(?:19|20)\d{2}\b/);

  if (!match) return null;

  const extractedYear = Number(match[0]);

  return extractedYear >= MIN_VALID_YEAR &&
    extractedYear <= MAX_VALID_YEAR
    ? extractedYear
    : null;
}

function getSelectedValues(group) {
  return (group.options ?? [])
    .flatMap(option => [option?.value, option?.text])
    .filter(Boolean);
}

function getSelectedCity(answerGroups) {
  const locationGroup = answerGroups.find(
    group => normalize(group.question.category) === "location"
  );

  if (!locationGroup) return null;

  const selectedValues = [
    ...getSelectedValues(locationGroup),
    locationGroup.value,
  ]
    .filter(value => value !== null && value !== undefined)
    .map(normalize);

  for (const selected of selectedValues) {
    if (Object.hasOwn(CITY_LOCATIONS, selected)) {
      return selected;
    }
  }

  return null;
}

function matchesSelectedCity(car, selectedCity) {
  if (!selectedCity) return true;

  const carLocation = normalize(car.location);

  if (!carLocation) return false;

  return CITY_LOCATIONS[selectedCity].has(carLocation);
}

// Prices below 10,000 EGP are treated as unreliable.
function parsePrice(value) {
  if (value === null || value === undefined) return null;

  if (typeof value === "number") {
    return Number.isFinite(value) && value >= MIN_VALID_PRICE
      ? value
      : null;
  }

  const cleaned = String(value).replace(/,/g, "");
  const match = cleaned.match(/\d+(?:\.\d+)?/);

  if (!match) return null;

  const price = Number(match[0]);

  if (!Number.isFinite(price) || price < MIN_VALID_PRICE) {
    return null;
  }

  return price;
}

function getCandidatePrice(car) {
  return parsePrice(car.price);
}

function categoricalMatch(selected, actual) {
  const wanted = normalize(selected);
  const found = normalize(actual);

  if (!wanted || !found) return 0;
  if (wanted === "any") return 1;

  if (
    wanted === found ||
    wanted.includes(found) ||
    found.includes(wanted)
  ) {
    return 1;
  }

  const aliases = {
    automatic: ["auto", "automatic transmission"],
    manual: ["manual transmission", "stick"],
    petrol: ["gasoline", "gas"],
    gasoline: ["petrol", "gas"],
    suv: ["sport utility vehicle"],
  };

  return (
    (aliases[wanted] ?? []).includes(found) ||
    (aliases[found] ?? []).includes(wanted)
  ) ? 1 : 0;
}

function getBudgetScore(budget, car) {
  const maxBudget = Number(budget);
  const price = getCandidatePrice(car);

  if (
    !Number.isFinite(maxBudget) ||
    maxBudget <= 0 ||
    price === null
  ) {
    return null;
  }

  if (price <= maxBudget) return 1;

  return Math.max(0, 1 - (price - maxBudget) / maxBudget);
}

function getQuestionField(question) {
  const category = normalize(question.category).replace(/\s+/g, "_");

  if (BUDGET_CATEGORIES.has(category)) return "budget";

  return CATEGORY_FIELDS[category] ?? null;
}

function getYearScore(selected, actualYear) {
  if (actualYear === null) return null;

  const value = normalize(selected);

  if (value === "any") return 1;

  const exactYear = value.match(/\b(?:19|20)\d{2}\b/);

  if (exactYear) {
    return Number(exactYear[0]) === actualYear ? 1 : 0;
  }

  const years = value.match(/\b(?:19|20)\d{2}\b/g);

  if (years && years.length >= 2) {
    const min = Math.min(...years.map(Number));
    const max = Math.max(...years.map(Number));

    return actualYear >= min && actualYear <= max ? 1 : 0;
  }

  return null;
}

export function calculateCarRecommendation(car, answerGroups, allCars = []) {
  let weightedScore = 0;
  let totalWeight = 0;
  let scoredQuestions = 0;

  const reasons = [];

  const priorities = answerGroups
    .filter(group => normalize(group.question.category) === "priorities")
    .flatMap(group => getSelectedValues(group))
    .map(normalize);

  const priorityWeights = {
    performance: "performance",
    safety: "safety",
    comfort: "comfort",
    fuel_economy: "fuel_economy",
    low_maintenance: "low_maintenance",
  };

  const carYear = getValidCarYear(car);

  for (const group of answerGroups) {
    const question = group.question;
    const category = normalize(question.category);
    const field = getQuestionField(question);

    if (category === "priorities") continue;

    if (["usage", "condition", "location"].includes(category)) continue;

    if (!field) continue;

    const weight = Math.max(1, Number(question.weight) || 1);

    let questionScore;
    let actual;

    if (field === "budget") {
      if (group.value === null || group.value === undefined) continue;

      questionScore = getBudgetScore(group.value, car);

      if (questionScore === null) continue;
    } else if (field === "year") {
      const selectedValues = getSelectedValues(group);

      if (!selectedValues.length || carYear === null) continue;

      const scores = selectedValues
        .map(value => getYearScore(value, carYear))
        .filter(score => score !== null);

      if (!scores.length) continue;

      questionScore = Math.max(...scores);
    } else {
      const selectedValues = getSelectedValues(group);

      if (!selectedValues.length) continue;

      actual = car[field];

      if (
        actual === null ||
        actual === undefined ||
        actual === ""
      ) {
        continue;
      }

      const scores = selectedValues.map(value => {
        if (typeof actual === "number") {
          const direction = normalize(value);

          if (direction === "high" || direction === "excellent") {
            const values = allCars
              .map(item => Number(item[field]))
              .filter(Number.isFinite);

            if (!values.length) return 0;

            const min = Math.min(...values);
            const max = Math.max(...values);

            return max === min ? 1 : (actual - min) / (max - min);
          }

          return 0;
        }

        return categoricalMatch(value, actual);
      });

      questionScore = Math.max(...scores);
    }

    const priorityMatch = priorities.some(priority => {
      const priorityField = priorityWeights[priority];
      return priorityField === field;
    });

    const finalWeight = weight * (priorityMatch ? 2 : 1);

    weightedScore += questionScore * finalWeight;
    totalWeight += finalWeight;
    scoredQuestions++;

    if (questionScore > 0) {
      reasons.push({
        category: question.category,
        match_percentage: Math.round(questionScore * 100),
        weight: finalWeight,
      });
    }
  }

  return {
    score: totalWeight
      ? Math.round((weightedScore / totalWeight) * 100)
      : 0,
    matched_questions: reasons.length,
    total_scored_questions: scoredQuestions,
    reasons,
  };
}

export function rankCars(cars, answerGroups) {
  const selectedCity = getSelectedCity(answerGroups);

  // Filter by city BEFORE calculating recommendation scores.
  const filteredCars = selectedCity
    ? cars.filter(car => matchesSelectedCity(car, selectedCity))
    : cars;

  const budgetGroup = answerGroups.find(group =>
    BUDGET_CATEGORIES.has(
      normalize(group.question.category).replace(/\s+/g, "_")
    )
  );

  const maxBudget = Number(budgetGroup?.value);

  return filteredCars
    .map(car => ({
      ...car,
      recommendation: calculateCarRecommendation(
        car,
        answerGroups,
        filteredCars
      ),
    }))
    .sort((a, b) => {
      const scoreDifference =
        b.recommendation.score - a.recommendation.score;

      if (scoreDifference !== 0) return scoreDifference;

      const priceA = getCandidatePrice(a);
      const priceB = getCandidatePrice(b);

      const aWithinBudget =
        Number.isFinite(maxBudget) &&
        maxBudget > 0 &&
        priceA !== null &&
        priceA <= maxBudget;

      const bWithinBudget =
        Number.isFinite(maxBudget) &&
        maxBudget > 0 &&
        priceB !== null &&
        priceB <= maxBudget;

      if (aWithinBudget && bWithinBudget && priceA !== priceB) {
        return priceA - priceB;
      }

      return (
        String(a.brand ?? "").localeCompare(String(b.brand ?? "")) ||
        String(a.model ?? "").localeCompare(String(b.model ?? ""))
      );
    });
}
