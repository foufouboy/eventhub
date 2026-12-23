import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { getEnv } from "./config/get-env";
import { authRouter } from "./routes/auth.route";
import { eventRouter } from "./routes/event.route";
import { errorHandler } from "./middlewares/error-handler";

const app = express();

app.use(helmet());

app.use(
	cors({
		origin: getEnv("CLIENT_URL", "http://localhost:5173"),
		credentials: true,
	}),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(authRouter);
app.use(eventRouter);

app.use(errorHandler);

export default app;
