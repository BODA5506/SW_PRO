
import { prisma } from "../src/config/prisma.js";

const questions = [
  {
    id: 1, order_num: 10, key: "budget_max",
    type: "range", text: "What is your maximum budget?",
    hint: "In Egyptian pounds. We only show cars at or under this price.",
    range_min: 300000, range_max: 8000000,
    range_step: 50000, range_default: 1500000,
    category: "budget", weight: 25, options: [],
  },
  {
    id: 2, order_num: 20, key: "usage",
    type: "single", text: "What will you mostly use the car for?",
    category: "usage", weight: 10,
    options: [
      { id: 21, text: "Getting around the city", value: "city" },
      { id: 22, text: "Family trips and school runs", value: "highway", extra: { priorities: ["comfort"] } },
      { id: 23, text: "Off-road and adventure", value: "offroad" },
      { id: 24, text: "Work and carrying things", value: "work" },
      { id: 25, text: "Long highway drives", value: "highway" },
    ],
  },
  {
    id: 7, order_num: 30, key: "seats",
    type: "single", text: "How many people usually ride in the car?",
    category: "seats", weight: 0,
    options: [
      { id: 71, text: "1 - 2 people", value: "2" },
      { id: 72, text: "3 - 4 people", value: "4" },
      { id: 73, text: "5 people", value: "5" },
      { id: 74, text: "6 or more", value: "7" },
    ],
  },
  {
    id: 8, order_num: 40, key: "body",
    type: "multiple", max_selections: 2,
    text: "Do you have a body type in mind?",
    hint: 'Pick up to 2, or choose "No preference".',
    category: "body", weight: 15,
    options: [
      { id: 81, text: "Hatchback", value: "hatchback" },
      { id: 82, text: "Sedan", value: "sedan" },
      { id: 83, text: "SUV", value: "suv" },
      { id: 84, text: "Pickup", value: "pickup" },
      { id: 85, text: "Van / MPV", value: "van" },
      { id: 86, text: "No preference", value: "any", exclusive: true },
    ],
  },
  {
    id: 9, order_num: 50, key: "fuel",
    type: "single", text: "Which fuel do you prefer?",
    category: "fuel", weight: 10,
    options: [
      { id: 91, text: "Petrol", value: "petrol" },
      { id: 92, text: "Diesel", value: "diesel" },
      { id: 93, text: "Hybrid", value: "hybrid" },
      { id: 94, text: "Electric", value: "electric" },
      { id: 95, text: "No preference", value: "any" },
    ],
  },
  {
    id: 11, order_num: 60, key: "transmission",
    type: "single", text: "Automatic or manual?",
    category: "transmission", weight: 10,
    options: [
      { id: 111, text: "Automatic", value: "automatic" },
      { id: 112, text: "Manual", value: "manual" },
      { id: 113, text: "No preference", value: "any" },
    ],
  },
  {
    id: 12, order_num: 70, key: "priorities",
    type: "multiple", max_selections: 2,
    text: "What matters most to you?",
    hint: "Pick up to 2.",
    category: "priorities", weight: 30,
    options: [
      { id: 121, text: "Performance", value: "performance" },
      { id: 122, text: "Safety", value: "safety" },
      { id: 123, text: "Comfort & technology", value: "comfort" },
      { id: 124, text: "Fuel economy", value: "fuel_economy" },
      { id: 125, text: "Low maintenance", value: "low_maintenance" },
    ],
  },
  {
    id: 14, order_num: 80, key: "condition",
    type: "single", text: "New or used?",
    category: "condition", weight: 0,
    options: [
      { id: 141, text: "New", value: "new" },
      { id: 142, text: "Used", value: "used" },
      { id: 143, text: "No preference", value: "any" },
    ],
  },
  {
    id: 15, order_num: 90, key: "city",
    type: "select", text: "Which city are you in?",
    hint: "We use this to show showrooms near you.",
    category: "location", weight: 0,
    options: [
      { id: 151, text: "Cairo", value: "Cairo" },
      { id: 152, text: "Giza", value: "Giza" },
      { id: 153, text: "Alexandria", value: "Alexandria" },
      { id: 154, text: "Mansoura", value: "Mansoura" },
      { id: 155, text: "Hurghada", value: "Hurghada" },
      { id: 156, text: "Luxor", value: "Luxor" },
    ],
  },
];

async function main() {
  for (const question of questions) {
    const { options, ...questionData } = question;

    await prisma.questions.upsert({
      where: { id: question.id },
      update: questionData,
      create: questionData,
    });

    for (const option of options) {
      const { id, ...optionData } = option;

      await prisma.question_options.upsert({
        where: { id },
        update: {
          ...optionData,
          question_id: question.id,
        },
        create: {
          id,
          question_id: question.id,
          ...optionData,
        },
      });
    }
  }

  console.log("Successfully seeded 9 questions and their options.");
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
