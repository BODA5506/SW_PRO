
import test from "node:test";
import assert from "node:assert/strict";

import {
  calculateCarRecommendation,
  rankCars,
} from "../src/services/recommendation.service.js";

// Test 1: Matching categorical and budget answers.
test("A car matching selected categorical and budget answers gets 100", () => {
  const car = {
    id: 1,
    brand: "Example",
    model: "SUV",
    body_type: "SUV",
    price: "450000",
  };

  const answers = [
    {
      question: {
        category: "body_type",
        weight: 15,
      },
      options: [
        {
          value: "SUV",
          text: "SUV",
        },
      ],
    },
    {
      question: {
        category: "budget",
        weight: 25,
      },
      value: 500000,
      options: [],
    },
  ];

  const result = calculateCarRecommendation(
    car,
    answers,
    [car]
  );

  assert.equal(result.score, 100);
  assert.equal(result.matched_questions, 2);
  assert.equal(result.total_scored_questions, 2);
});

// Test 2: A car above the budget gets a partial score.
test("A car above the selected budget gets a partial score", () => {
  const car = {
    id: 1,
    brand: "Example",
    model: "Sedan",
    price: "600000",
  };

  const answers = [
    {
      question: {
        category: "budget",
        weight: 25,
      },
      value: 500000,
      options: [],
    },
  ];

  const result = calculateCarRecommendation(
    car,
    answers,
    [car]
  );

  assert.equal(result.score, 80);
});

// Test 3: Missing attributes are not counted as mismatches.
test("Missing car attributes are skipped instead of penalized", () => {
  const car = {
    id: 1,
    brand: "Example",
    model: "Unknown",
    price: null,
  };

  const answers = [
    {
      question: {
        category: "fuel_type",
        weight: 10,
      },
      options: [
        {
          value: "Hybrid",
          text: "Hybrid",
        },
      ],
    },
  ];

  const result = calculateCarRecommendation(
    car,
    answers,
    [car]
  );

  assert.equal(result.score, 0);
  assert.equal(result.total_scored_questions, 0);
});

// Test 4: Cars are ranked by recommendation score.
test("rankCars puts the higher matching car first", () => {
  const answers = [
    {
      question: {
        category: "fuel_type",
        weight: 10,
      },
      options: [
        {
          value: "Hybrid",
          text: "Hybrid",
        },
      ],
    },
  ];

  const cars = [
    {
      id: 1,
      brand: "B",
      model: "One",
      fuel_type: "Petrol",
    },
    {
      id: 2,
      brand: "A",
      model: "Two",
      fuel_type: "Hybrid",
    },
  ];

  const ranked = rankCars(cars, answers);

  assert.equal(ranked[0].id, 2);
  assert.equal(ranked[0].recommendation.score, 100);
  assert.equal(ranked[1].id, 1);
  assert.equal(ranked[1].recommendation.score, 0);
});
