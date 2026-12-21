-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "public"."cars" (
    "id" SERIAL NOT NULL,
    "brand" VARCHAR(100) NOT NULL,
    "brand_origin" VARCHAR(100) NOT NULL,
    "model" VARCHAR(100) NOT NULL,
    "year" INTEGER NOT NULL,
    "body_type" VARCHAR(50) NOT NULL,
    "fuel_type" VARCHAR(50) NOT NULL,
    "transmission" VARCHAR(50) NOT NULL,
    "seats" INTEGER NOT NULL,
    "fuel_economy" INTEGER NOT NULL,
    "safety" INTEGER NOT NULL,
    "comfort" INTEGER NOT NULL,
    "performance" INTEGER NOT NULL,
    "low_maintenance" INTEGER NOT NULL,
    "description" TEXT,

    CONSTRAINT "cars_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."playing_with_neon" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "value" REAL,

    CONSTRAINT "playing_with_neon_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."question_options" (
    "id" SERIAL NOT NULL,
    "question_id" INTEGER NOT NULL,
    "text" VARCHAR(255) NOT NULL,
    "value" VARCHAR(100) NOT NULL,

    CONSTRAINT "question_options_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."questions" (
    "id" SERIAL NOT NULL,
    "text" TEXT NOT NULL,
    "category" VARCHAR(100) NOT NULL,
    "type" VARCHAR(50) NOT NULL,
    "weight" INTEGER NOT NULL,
    "order_num" INTEGER NOT NULL,

    CONSTRAINT "questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."showroom_cars" (
    "id" SERIAL NOT NULL,
    "car_id" INTEGER NOT NULL,
    "showroom_id" INTEGER NOT NULL,
    "price" DECIMAL(12,2) NOT NULL,
    "condition" VARCHAR(50) NOT NULL,
    "mileage_km" INTEGER,
    "color" VARCHAR(50),
    "status" VARCHAR(50) NOT NULL,

    CONSTRAINT "showroom_cars_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."showrooms" (
    "id" SERIAL NOT NULL,
    "owner_id" INTEGER NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "city" VARCHAR(100) NOT NULL,
    "address" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "phone" VARCHAR(30),

    CONSTRAINT "showrooms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."user_answers" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "question_id" INTEGER NOT NULL,
    "option_id" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_answers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."users" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "role" VARCHAR(30) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "public"."users"("email" ASC);

-- AddForeignKey
ALTER TABLE "public"."question_options" ADD CONSTRAINT "fk_question_options_question" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."showroom_cars" ADD CONSTRAINT "fk_showroom_cars_car" FOREIGN KEY ("car_id") REFERENCES "public"."cars"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."showroom_cars" ADD CONSTRAINT "fk_showroom_cars_showroom" FOREIGN KEY ("showroom_id") REFERENCES "public"."showrooms"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."showrooms" ADD CONSTRAINT "fk_showrooms_owner" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."user_answers" ADD CONSTRAINT "fk_user_answers_option" FOREIGN KEY ("option_id") REFERENCES "public"."question_options"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."user_answers" ADD CONSTRAINT "fk_user_answers_question" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "public"."user_answers" ADD CONSTRAINT "fk_user_answers_user" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
