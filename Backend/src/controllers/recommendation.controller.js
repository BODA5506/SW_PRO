
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { rankCars } from "../services/recommendation.service.js";

const requestSchema = z.object({
  limit: z.number().int().min(1).max(50).optional(),
}).optional();

// Extract transmission type from imported listing data.
export function getTransmission(transmission, features) {
  if (transmission && transmission.trim()) {
    return transmission;
  }

  if (typeof features !== "string") {
    return null;
  }

  const featureList = features
    .split("|")
    .map((feature) => feature.trim().toLowerCase());

  if (featureList.some((feature) => feature.includes("automatic"))) {
    return "automatic";
  }

  if (featureList.some((feature) => feature.includes("manual"))) {
    return "manual";
  }

  return null;
}

export async function getRecommendations(req, res, next) {
  try {
    const validation = requestSchema.safeParse(req.body ?? {});

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid recommendation request",
        errors: validation.error.issues,
      });
    }

    // 1. Get the user's saved answers.
    const answerRows = await prisma.user_answers.findMany({
      where: { user_id: req.user.id },
      include: {
        questions: true,
        question_options: {
          select: {
            id: true,
            text: true,
            value: true,
          },
        },
      },
      orderBy: { id: "asc" },
    });

    if (!answerRows.length) {
      return res.status(400).json({
        success: false,
        message:
          "Please answer the questionnaire before requesting recommendations",
      });
    }

    // 2. Group answers by question.
    const grouped = new Map();

    for (const row of answerRows) {
      if (!grouped.has(row.question_id)) {
        grouped.set(row.question_id, {
          question: row.questions,
          options: [],
          value: null,
        });
      }

      const group = grouped.get(row.question_id);

      if (row.answer_value !== null) {
        group.value = row.answer_value;
      }

      if (row.question_options) {
        group.options.push(row.question_options);
      }
    }

    const answerGroups = [...grouped.values()];

    // 3. Fetch imported listings and showroom listings.
    const [importedListings, showroomCars] = await Promise.all([
      prisma.cars_import.findMany(),

      prisma.cars.findMany({
        where: {
          showroom_cars: {
            some: {},
          },
        },
        include: {
          showroom_cars: {
            include: {
              showrooms: {
                select: {
                  id: true,
                  name: true,
                  city: true,
                  address: true,
                  latitude: true,
                  longitude: true,
                  phone: true,
                },
              },
            },
          },
        },
      }),
    ]);

    // 4. Normalize imported listings.
    // Imported listings currently have no image_url field.
    const importedCandidates = importedListings.map((listing) => ({
      id: String(listing.id),
      source: "imported",
      source_label: "Imported listing",

      title: listing.title,
      brand: listing.company ?? "",
      model: listing.model ?? "",
      year: listing.year,

      price: listing.price,
      mileage: listing.mileage,
      color: listing.color,
      transmission: getTransmission(
        listing.transmission,
        listing.features
      ),
      location: listing.location,
      date_posted: listing.date_posted,
      features: listing.features,
      detail_link: listing.detail_link,

      image_url: null,
    }));

    // 5. Normalize showroom listings.
    // Each showroom listing becomes a separate recommendation.
    const showroomCandidates = showroomCars.flatMap((car) =>
      car.showroom_cars.map((listing) => ({
        id: String(listing.id),
        car_id: car.id,

        source: "showroom",
        source_label: "Showroom car",

        brand: car.brand,
        brand_origin: car.brand_origin,
        model: car.model,
        year: car.year,
        body_type: car.body_type,
        fuel_type: car.fuel_type,
        transmission: car.transmission,
        seats: car.seats,
        fuel_economy: car.fuel_economy,
        safety: car.safety,
        comfort: car.comfort,
        performance: car.performance,
        low_maintenance: car.low_maintenance,
        description: car.description,

        // Image stored in the cars table.
        image_url: car.image_url,

        price: listing.price.toString(),
        condition: listing.condition,
        mileage_km: listing.mileage_km,
        color: listing.color,
        status: listing.status,

        showroom: listing.showrooms,
      }))
    );

    // 6. Combine both sources.
    const allCandidates = [
      ...importedCandidates,
      ...showroomCandidates,
    ];

    if (!allCandidates.length) {
      return res.status(200).json({
        success: true,
        count: 0,
        recommendations: [],
        message: "No car listings are available yet",
      });
    }

    // 7. Rank all candidates using the same recommendation service.
    const ranked = rankCars(allCandidates, answerGroups);

    const hasScorableAnswers = ranked.some(
      (car) => car.recommendation.total_scored_questions > 0
    );

    if (!hasScorableAnswers) {
      return res.status(422).json({
        success: false,
        message:
          "The saved question categories do not yet map to available car attributes or prices.",
      });
    }

    // 8. Return the best matching cars.
    const limit = validation.data?.limit ?? 10;

    const recommendations = ranked
      .filter((car) => car.recommendation.total_scored_questions > 0)
      .slice(0, limit)
      .map((car, index) => ({
        rank: index + 1,
        ...car,
      }));

    return res.status(200).json({
      success: true,
      count: recommendations.length,

      sources: {
        imported_listings: importedCandidates.length,
        showroom_listings: showroomCandidates.length,
      },

      scoring: {
        method: "Weighted matching score",
        score_range: "0-100",
        note:
          "Recommendations are ranked by weighted matching. Missing attributes reduce data coverage, while budget matching uses listing prices. Cars exceeding the selected budget are excluded.",
      },

      recommendations,
    });
  } catch (error) {
    return next(error);
  }
}
