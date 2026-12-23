
const CATEGORY_FIELDS = {
  body: "body_type",
  body_type: "body_type",
  fuel: "fuel_type",
  fuel_type: "fuel_type",
  transmission: "transmission",
  seats: "seats",
  condition: "condition",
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

// Default weights for questions whose database weight is zero.
const DEFAULT_WEIGHTS = {
  budget: 25,
  usage: 10,
  seats: 15,
  body: 15,
  fuel: 10,
  transmission: 10,
  condition: 5,
  year: 10,
};

// Known locations only.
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

  mansoura: new Set(["mansoura"]),
  hurghada: new Set(["hurghada"]),
  luxor: new Set(["luxor"]),
};

function normalize(value) {
  return String(value ?? "")
    .toLowerCase()
    .trim()
    .replace(/[_-]+/g, " ")
    .replace(/[^a-z0-9. ]/g, " ")
    .replace(/\s+/g, " ");
}

function getCategory(group) {
  return normalize(group.question.category);
}

function getSelectedValues(group) {
  return (group.options ?? [])
    .flatMap((option) => [option?.value, option?.text])
    .filter(
      (value) => value !== null && value !== undefined && value !== ""
    );
}

function getEffectiveWeight(question, category) {
  const databaseWeight = Number(question.weight);

  if (Number.isFinite(databaseWeight) && databaseWeight > 0) {
    return databaseWeight;
  }

  return DEFAULT_WEIGHTS[category] ?? 5;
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

function getSelectedCity(answerGroups) {
  const locationGroup = answerGroups.find(
    (group) => getCategory(group) === "location"
  );

  if (!locationGroup) return null;

  const selectedValues = [
    ...getSelectedValues(locationGroup),
    locationGroup.value,
  ]
    .filter((value) => value !== null && value !== undefined)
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
    diesel: ["diesel fuel"],
    hybrid: ["hybrid electric"],
    electric: ["ev", "electric vehicle"],
    van: ["mpv", "minivan"],
  };

  return (
    (aliases[wanted] ?? []).includes(found) ||
    (aliases[found] ?? []).includes(wanted)
  )
    ? 1
    : 0;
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

  return Math.max(
    0,
    1 - (price - maxBudget) / maxBudget
  );
}

function getQuestionField(question) {
  const category = normalize(question.category).replace(/\s+/g, "_");

  if (BUDGET_CATEGORIES.has(category)) return "budget";

  if (category === "usage") return null;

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

// "6 or more" means at least 6 seats.
// Other options use their stored numeric value.
function getMinimumSeats(group) {
  const selectedOptions = group.options ?? [];

  for (const option of selectedOptions) {
    const text = normalize(option.text);
    const value = normalize(option.value);

    const moreMatch = text.match(
      /(\d+)\s*(?:or more|and more|\+)/
    );

    if (moreMatch) {
      return Number(moreMatch[1]);
    }

    const numericValue = Number(value);

    if (Number.isFinite(numericValue) && numericValue > 0) {
      return numericValue;
    }
  }

  return null;
}

function getPriorities(answerGroups) {
  return new Set(
    answerGroups
      .filter((group) => getCategory(group) === "priorities")
      .flatMap((group) => getSelectedValues(group))
      .map(normalize)
  );
}

function isPriorityMatch(field, priorities) {
  const priorityFields = {
    performance: "performance",
    safety: "safety",
    comfort: "comfort",
    fuel_economy: "fuel economy",
    low_maintenance: "low maintenance",
  };

  const selectedFields = new Set(
    Object.entries(priorityFields)
      .filter(([key, value]) =>
        priorities.has(key) || priorities.has(value)
      )
      .map(([key]) => key)
  );

  return selectedFields.has(field);
}

function getNumericScore(selected, actual, allCars, field) {
  const direction = normalize(selected);

  if (direction === "high" || direction === "excellent") {
    const values = allCars
      .map((item) => Number(item[field]))
      .filter(Number.isFinite);

    if (!values.length) return null;

    const min = Math.min(...values);
    const max = Math.max(...values);

    if (max === min) return 1;

    return Math.max(0, Math.min(1, (actual - min) / (max - min)));
  }

  if (direction === "low") {
    const values = allCars
      .map((item) => Number(item[field]))
      .filter(Number.isFinite);

    if (!values.length) return null;

    const min = Math.min(...values);
    const max = Math.max(...values);

    if (max === min) return 1;

    return Math.max(0, Math.min(1, (max - actual) / (max - min)));
  }

  return null;
}

// Hard constraints are enforced only when the relevant car data exists.
// Missing data is not treated as a match or as a mismatch.
function passesHardConstraints(car, answerGroups) {
  for (const group of answerGroups) {
    const category = getCategory(group);

    if (category === "budget") {
      const budget = Number(group.value);
      const price = getCandidatePrice(car);

      if (
        Number.isFinite(budget) &&
        budget > 0 &&
        price !== null &&
        price > budget
      ) {
        return false;
      }
    }

    if (category === "seats") {
      const requiredSeats = getMinimumSeats(group);
      const actualSeats = Number(car.seats);

      if (
        requiredSeats !== null &&
        Number.isFinite(actualSeats) &&
        actualSeats > 0 &&
        actualSeats < requiredSeats
      ) {
        return false;
      }
    }

    if (category === "condition") {
      const selectedValues = getSelectedValues(group)
        .map(normalize)
        .filter((value) => value !== "any");

      const actualCondition = normalize(car.condition);

      if (
        selectedValues.length > 0 &&
        actualCondition
      ) {
        const matches = selectedValues.some(
          (value) => categoricalMatch(value, actualCondition) === 1
        );

        if (!matches) return false;
      }
    }
  }

  return true;
}

export function calculateCarRecommendation(
  car,
  answerGroups,
  allCars = []
) {
  let weightedScore = 0;
  let possibleWeight = 0;
  let availableWeight = 0;
  let scoredQuestions = 0;

  const reasons = [];
  const priorities = getPriorities(answerGroups);
  const carYear = getValidCarYear(car);

  for (const group of answerGroups) {
    const question = group.question;
    const category = getCategory(group);

    if (
      category === "priorities" ||
      category === "location"
    ) {
      continue;
    }

    const field = getQuestionField(question);

    const selectedValues =
      category === "budget"
        ? [group.value].filter(
            (value) => value !== null && value !== undefined
          )
        : getSelectedValues(group);

    if (!selectedValues.length) continue;

    const baseWeight = getEffectiveWeight(question, category);

    let questionScore = null;
    let actual = null;

    if (field === "budget") {
      questionScore = getBudgetScore(group.value, car);
    } else if (field === "year") {
      if (carYear !== null) {
        const scores = selectedValues
          .map((value) => getYearScore(value, carYear))
          .filter((score) => score !== null);

        if (scores.length) {
          questionScore = Math.max(...scores);
        }
      }
    } else if (field === "seats") {
      actual = Number(car.seats);

      if (Number.isFinite(actual) && actual > 0) {
        const requiredSeats = getMinimumSeats(group);

        if (requiredSeats !== null) {
          questionScore = actual >= requiredSeats ? 1 : 0;
        }
      }
    } else if (field) {
      actual = car[field];

      if (
        actual !== null &&
        actual !== undefined &&
        actual !== ""
      ) {
        const scores = selectedValues.map((value) => {
          if (typeof actual === "number") {
            return getNumericScore(
              value,
              actual,
              allCars,
              field
            );
          }

          return categoricalMatch(value, actual);
        }).filter((score) => score !== null);

        if (scores.length) {
          questionScore = Math.max(...scores);
        }
      }
    }

    // A missing attribute lowers coverage and the overall score.
    // It is never silently treated as a successful match.
    const priorityMatch = isPriorityMatch(field, priorities);
    const finalWeight = baseWeight * (priorityMatch ? 2 : 1);

    possibleWeight += finalWeight;

    if (questionScore === null) {
      continue;
    }

    availableWeight += finalWeight;
    weightedScore += questionScore * finalWeight;
    scoredQuestions++;

    if (questionScore > 0) {
      reasons.push({
        category: question.category,
        match_percentage: Math.round(questionScore * 100),
        weight: finalWeight,
      });
    }
  }

  const score = possibleWeight
    ? Math.round((weightedScore / possibleWeight) * 100)
    : 0;

  const dataCoverage = possibleWeight
    ? Math.round((availableWeight / possibleWeight) * 100)
    : 0;

  return {
    score,
    data_coverage: dataCoverage,
    matched_questions: reasons.length,
    total_scored_questions: scoredQuestions,
    total_answered_questions: answerGroups.filter((group) => {
      const category = getCategory(group);
      return category !== "priorities" && category !== "location";
    }).length,
    reasons,
  };
}

export function rankCars(cars, answerGroups) {
  const selectedCity = getSelectedCity(answerGroups);

  const filteredCars = selectedCity
    ? cars.filter((car) => matchesSelectedCity(car, selectedCity))
    : cars;

  const eligibleCars = filteredCars.filter((car) =>
    passesHardConstraints(car, answerGroups)
  );

  return eligibleCars
    .map((car) => ({
      ...car,
      recommendation: calculateCarRecommendation(
        car,
        answerGroups,
        eligibleCars
      ),
    }))
    .sort((a, b) => {
      const scoreDifference =
        b.recommendation.score - a.recommendation.score;

      if (scoreDifference !== 0) return scoreDifference;

      const coverageDifference =
        b.recommendation.data_coverage -
        a.recommendation.data_coverage;

      if (coverageDifference !== 0) return coverageDifference;

      const priceA = getCandidatePrice(a);
      const priceB = getCandidatePrice(b);

      if (priceA !== null && priceB !== null && priceA !== priceB) {
        return priceA - priceB;
      }

      if (priceA !== null && priceB === null) return -1;
      if (priceA === null && priceB !== null) return 1;

      return (
        String(a.brand ?? "").localeCompare(String(b.brand ?? "")) ||
        String(a.model ?? "").localeCompare(String(b.model ?? ""))
      );
    });
}
