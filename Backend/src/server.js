
import "dotenv/config";

import app from "./app.js";
import { validateEnvironment } from "./config/validateEnv.js";

validateEnvironment();

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
  console.log(`SmartCar Backend running on port ${PORT}`);
});
