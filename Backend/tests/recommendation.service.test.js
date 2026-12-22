
import test from "node:test";
import assert from "node:assert/strict";

import {
  calculateCarRecommendation,
  rankCars,
} from "../src/services/recommendation.service.js";

import {
  getTransmission,
} from "../src/controllers/recommendation.controller.js";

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
      question: { category: "body_type", weight: 15 },
      options: [{ value: "SUV", text: "SUV" }],
    },
    {
      question: { category: "budget", weight: 25 },
      value: 500000,
      options: [],
    },
  ];

  const result = calculateCarRecommendation(car, answers, [car]);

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
      question: { category: "budget", weight: 25 },
      value: 500000,
      options: [],
    },
  ];

  const result = calculateCarRecommendation(car, answers, [car]);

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
      question: { category: "fuel_type", weight: 10 },
      options: [{ value: "Hybrid", text: "Hybrid" }],
    },
  ];

  const result = calculateCarRecommendation(car, answers, [car]);

  assert.equal(result.score, 0);
  assert.equal(result.total_scored_questions, 0);
});

// Test 4: Cars are ranked by recommendation score.
test("rankCars puts the higher matching car first", () => {
  const answers = [
    {
      question: { category: "fuel_type", weight: 10 },
      options: [{ value: "Hybrid", text: "Hybrid" }],
    },
  ];

  const cars = [
    { id: 1, brand: "B", model: "One", fuel_type: "Petrol" },
    { id: 2, brand: "A", model: "Two", fuel_type: "Hybrid" },
  ];

  const ranked = rankCars(cars, answers);

  assert.equal(ranked[0].id, 2);
  assert.equal(ranked[0].recommendation.score, 100);
  assert.equal(ranked[1].id, 1);
  assert.equal(ranked[1].recommendation.score, 0);
});

// Test 5: Cheaper cars rank first when recommendation scores are equal.
test("Cheaper cars rank first when recommendation scores are equal", () => {
  const answers = [
    {
      question: { category: "budget", weight: 25 },
      value: 1000000,
      options: [],
    },
  ];

  const cars = [
    { id: 1, brand: "Toyota", model: "Corolla", price: "900000" },
    { id: 2, brand: "Toyota", model: "Corolla", price: "400000" },
  ];

  const ranked = rankCars(cars, answers);

  assert.equal(ranked[0].id, 2);
  assert.equal(ranked[1].id, 1);
});

// Test 6: Prices below 10,000 EGP are ignored in budget scoring.
test("Unreliable prices below 10,000 are skipped in budget scoring", () => {
  const car = {
    id: 1,
    brand: "MG",
    model: "RX5",
    price: "1300 EGP",
  };

  const answers = [
    {
      question: { category: "budget", weight: 25 },
      value: 1000000,
      options: [],
    },
  ];

  const result = calculateCarRecommendation(car, answers, [car]);

  assert.equal(result.score, 0);
  assert.equal(result.total_scored_questions, 0);
});

// Test 7: Valid prices are still used in budget scoring.
test("Valid prices are still used in budget scoring", () => {
  const car = {
    id: 1,
    brand: "Toyota",
    model: "Corolla",
    price: "450000 EGP",
  };

  const answers = [
    {
      question: { category: "budget", weight: 25 },
      value: 500000,
      options: [],
    },
  ];

  const result = calculateCarRecommendation(car, answers, [car]);

  assert.equal(result.score, 100);
  assert.equal(result.total_scored_questions, 1);
});

// Test 8: Unreliable prices do not affect cheaper-car ranking.
test("Cars with unreliable prices are excluded from price tie-breaking", () => {
  const answers = [
    {
      question: { category: "budget", weight: 25 },
      value: 1000000,
      options: [],
    },
  ];

  const cars = [
    { id: 1, brand: "Toyota", model: "Corolla", price: "1300 EGP" },
    { id: 2, brand: "Toyota", model: "Corolla", price: "400000 EGP" },
  ];

  const ranked = rankCars(cars, answers);

  assert.equal(ranked[0].id, 2);
  assert.equal(ranked[1].id, 1);
});

// Test 9: Transmission extraction.
test("getTransmission extracts Automatic from features", () => {
  assert.equal(
    getTransmission(null, "Automatic | Air Conditioner"),
    "automatic"
  );
});

test("getTransmission preserves existing transmission", () => {
  assert.equal(
    getTransmission("Manual", "Automatic | Air Conditioner"),
    "Manual"
  );
});

test("getTransmission returns null when transmission is unknown", () => {
  assert.equal(
    getTransmission(null, "Air Conditioner | Remote Control"),
    null
  );
});
test("extracts valid year from title when stored year is invalid", async () => {
  const { getValidCarYear } = await import(
    "../src/services/recommendation.service.js"
  );

  assert.equal(
    getValidCarYear({
      year: 3008,
      title: "Peugeot 3008 2021",
    }),
    2021
  );

  assert.equal(
    getValidCarYear({
      year: 2019,
      title: "BMW X6 M 2019",
    }),
    2019
  );

  assert.equal(
    getValidCarYear({
      year: 3008,
      title: "Peugeot 3008",
    }),
    null
  );
});

// City filtering tests

test("Selecting Cairo returns Cairo locations only", () => {
  const cars = [
    { id: 1, location: "Cairo" },
    { id: 2, location: "Nasr city" },
    { id: 3, location: "Tagamo3 - New Cairo" },
    { id: 4, location: "Giza" },
    { id: 5, location: "6-Oct" },
    { id: 6, location: "Alexandria" },
    { id: 7, location: null },
  ];

  const answers = [
    {
      question: { category: "location", weight: 0 },
      value: "Cairo",
      options: [],
    },
  ];

  const ranked = rankCars(cars, answers);

  assert.deepEqual(
    ranked.map(car => car.id).sort(),
    [1, 2, 3]
  );
});

test("Selecting Giza returns Giza locations only", () => {
  const cars = [
    { id: 1, location: "Giza" },
    { id: 2, location: "6-Oct" },
    { id: 3, location: "Sheikh Zayed City" },
    { id: 4, location: "Dokki" },
    { id: 5, location: "Cairo" },
    { id: 6, location: "Alexandria" },
  ];

  const answers = [
    {
      question: { category: "location", weight: 0 },
      value: "Giza",
      options: [],
    },
  ];

  const ranked = rankCars(cars, answers);

  assert.deepEqual(
    ranked.map(car => car.id).sort(),
    [1, 2, 3, 4]
  );
});

test("Selecting Alexandria includes its known areas only", () => {
  const cars = [
    { id: 1, location: "Alexandria" },
    { id: 2, location: "Agamy" },
    { id: 3, location: "Abu Qir" },
    { id: 4, location: "Borg el arab" },
    { id: 5, location: "Cairo" },
  ];

  const answers = [
    {
      question: { category: "location", weight: 0 },
      value: "Alexandria",
      options: [],
    },
  ];

  const ranked = rankCars(cars, answers);

  assert.deepEqual(
    ranked.map(car => car.id).sort(),
    [1, 2, 3, 4]
  );
});

test("Mansoura, Hurghada and Luxor return their own locations only", () => {
  const cars = [
    { id: 1, location: "Mansoura" },
    { id: 2, location: "Hurghada" },
    { id: 3, location: "Luxor" },
    { id: 4, location: "Cairo" },
  ];

  for (const city of ["Mansoura", "Hurghada", "Luxor"]) {
    const answers = [
      {
        question: { category: "location", weight: 0 },
        value: city,
        options: [],
      },
    ];

    const ranked = rankCars(cars, answers);

    assert.deepEqual(
      ranked.map(car => car.location),
      [city]
    );
  }
});

test("Cars without location are excluded when a city is selected", () => {
  const cars = [
    { id: 1, location: "Cairo" },
    { id: 2, location: null },
    { id: 3 },
  ];

  const answers = [
    {
      question: { category: "location", weight: 0 },
      value: "Cairo",
      options: [],
    },
  ];

  const ranked = rankCars(cars, answers);

  assert.deepEqual(
    ranked.map(car => car.id),
    [1]
  );
});

test("All cars remain available when no city is selected", () => {
  const cars = [
    { id: 1, location: "Cairo" },
    { id: 2, location: "Giza" },
    { id: 3, location: "Alexandria" },
    { id: 4, location: null },
  ];

  const ranked = rankCars(cars, []);

  assert.equal(ranked.length, 4);
});
