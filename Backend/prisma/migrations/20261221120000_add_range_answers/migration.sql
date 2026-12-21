-- AlterTable
ALTER TABLE "questions" ADD COLUMN     "range_default" INTEGER,
ADD COLUMN     "range_max" INTEGER,
ADD COLUMN     "range_min" INTEGER,
ADD COLUMN     "range_step" INTEGER;

-- AlterTable
ALTER TABLE "user_answers" ADD COLUMN     "answer_value" DOUBLE PRECISION,
ALTER COLUMN "option_id" DROP NOT NULL;
