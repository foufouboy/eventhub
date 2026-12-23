import app from "./app";
import { getEnv } from "./config/get-env";

const PORT = getEnv("PORT", "8000");

app.listen(PORT, () => {
	console.log(`✅ Server is running on port ${PORT}`);
});
