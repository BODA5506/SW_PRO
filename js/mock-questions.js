// =========================================================
// SAMPLE QUESTIONS - only used when GET /api/questions does not answer.
// They have the SAME SHAPE the backend should send (see API_CONTRACT.md).
// Everyone gets the same questions, in the same order.
//
// Fields:
//   order            : position in the quiz
//   type             : "single" | "multiple" | "range" | "select"
//   max_selections   : for "multiple"
//   key              : which part of the profile this answer fills (for offline scoring)
//   option.value     : the value for that key
//   option.extra     : more profile values this option adds (offline scoring only)
// Prices are in Egyptian pounds (EGP).
// =========================================================

var mockQuestions = {
  questions: [
    { id: 1, order: 10, key: "budget_max", type: "range", text: "What is your maximum budget?",
      hint: "In Egyptian pounds. We only show cars at or under this price.",
      min: 300000, max: 8000000, step: 50000, default: 1500000, question_options: [] },

    { id: 2, order: 20, key: "usage", type: "single", text: "What will you mostly use the car for?",
      question_options: [
        { id: 21, text: "Getting around the city", value: "city" },
        { id: 22, text: "Family trips and school runs", value: "highway", extra: { priorities: ["comfort"] } },
        { id: 23, text: "Off-road and adventure", value: "offroad" },
        { id: 24, text: "Work and carrying things", value: "work" },
        { id: 25, text: "Long highway drives", value: "highway" }
      ] },

    { id: 7, order: 30, key: "seats", type: "single", text: "How many people usually ride in the car?",
      question_options: [
        { id: 71, text: "1 - 2 people", value: 2 },
        { id: 72, text: "3 - 4 people", value: 4 },
        { id: 73, text: "5 people", value: 5 },
        { id: 74, text: "6 or more", value: 7 }
      ] },

    { id: 8, order: 40, key: "body", type: "multiple", max_selections: 2,
      text: "Do you have a body type in mind?", hint: "Pick up to 2, or choose \"No preference\".",
      question_options: [
        { id: 81, text: "Hatchback", value: "hatchback" },
        { id: 82, text: "Sedan", value: "sedan" },
        { id: 83, text: "SUV", value: "suv" },
        { id: 84, text: "Pickup", value: "pickup" },
        { id: 85, text: "Van / MPV", value: "van" },
        { id: 86, text: "No preference", value: "any", exclusive: true }
      ] },

    { id: 9, order: 50, key: "fuel", type: "single", text: "Which fuel do you prefer?",
      question_options: [
        { id: 91, text: "Petrol", value: "petrol" },
        { id: 92, text: "Diesel", value: "diesel" },
        { id: 93, text: "Hybrid", value: "hybrid" },
        { id: 94, text: "Electric", value: "electric" },
        { id: 95, text: "No preference", value: "any" }
      ] },

    { id: 11, order: 60, key: "transmission", type: "single", text: "Automatic or manual?",
      question_options: [
        { id: 111, text: "Automatic", value: "automatic" },
        { id: 112, text: "Manual", value: "manual" },
        { id: 113, text: "No preference", value: "any" }
      ] },

    { id: 12, order: 70, key: "priorities", type: "multiple", max_selections: 2,
      text: "What matters most to you?", hint: "Pick up to 2.",
      question_options: [
        { id: 121, text: "Performance", value: "performance" },
        { id: 122, text: "Safety", value: "safety" },
        { id: 123, text: "Comfort & technology", value: "comfort" },
        { id: 124, text: "Fuel economy", value: "fuel_economy" },
        { id: 125, text: "Low maintenance", value: "low_maintenance" }
      ] },

    { id: 14, order: 80, key: "condition", type: "single", text: "New or used?",
      question_options: [
        { id: 141, text: "New", value: "new" },
        { id: 142, text: "Used", value: "used" },
        { id: 143, text: "No preference", value: "any" }
      ] },

    { id: 15, order: 90, key: "city", type: "select", text: "Which city are you in?",
      hint: "We use this to show showrooms near you.",
      question_options: [
        { id: 151, text: "Cairo", value: "Cairo" },
        { id: 152, text: "Giza", value: "Giza" },
        { id: 153, text: "Alexandria", value: "Alexandria" },
        { id: 154, text: "Mansoura", value: "Mansoura" },
        { id: 155, text: "Hurghada", value: "Hurghada" },
        { id: 156, text: "Luxor", value: "Luxor" }
      ] }
  ]
};
