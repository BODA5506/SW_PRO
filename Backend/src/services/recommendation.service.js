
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
};

const BUDGET_CATEGORIES = new Set([
  "budget",
  "price",
  "price_range",
  "budget_range",
]);

function normalize(value) {
  return String(value ?? "")
    .toLowerCase()
    .trim()
    .replace(/[_-]+/g, " ")
    .replace(/[^a-z0-9. ]/g, " ")
    .replace(/\s+/g, " ");
}

function getSelectedValues(group) {
  return (group.options ?? [])
    .flatMap(option => [option?.value, option?.text])
    .filter(Boolean);
}

// Supports numbers, Prisma Decimal values, and prices such as "800,000 EGP".
function parsePrice(value) {
  if (value === null || value === undefined) return null;

  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }

  const cleaned = String(value).replace(/,/g, "");
  const match = cleaned.match(/\d+(?:\.\d+)?/);

  if (!match) return null;

  const price = Number(match[0]);
  return Number.isFinite(price) ? price : null;
}

function getCandidatePrice(car) {
  // Imported listings have a text price.
  // Showroom listings will have a numeric price after mapping in the controller.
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

  for (const group of answerGroups) {
    const question = group.question;
    const category = normalize(question.category);
    const field = getQuestionField(question);

    if (category === "priorities") continue;

    // These categories are not scored yet because their data is
    // not consistently available in both data sources.
    if (["usage", "condition", "location"].includes(category)) continue;

    if (!field) continue;

    const weight = Math.max(1, Number(question.weight) || 1);

    let questionScore;
    let actual;

    if (field === "budget") {
      if (group.value === null || group.value === undefined) continue;

      questionScore = getBudgetScore(group.value, car);

      // Do not penalize a car if its price is unavailable.
      if (questionScore === null) continue;
    } else {
      const selectedValues = getSelectedValues(group);

      if (!selectedValues.length) continue;

      actual = car[field];

      // Missing attributes must not count as mismatches.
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
  return cars
    .map(car => ({
      ...car,
      recommendation: calculateCarRecommendation(
        car,
        answerGroups,
        cars
      ),
    }))
    .sort((a, b) =>
      b.recommendation.score - a.recommendation.score ||
      String(a.brand ?? "").localeCompare(String(b.brand ?? "")) ||
      String(a.model ?? "").localeCompare(String(b.model ?? ""))
    );
}
