import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../../api/app";
import container from "../../api/config/dependency-injection";
import { getEnv } from "../../api/config/get-env";
import { registerAndLogin } from "./helpers";

describe("Endpoint: POST /events", () => {
	const validBody = {
		title: "Meetup TypeScript",
		description: "Soirée de talks autour de TypeScript",
		startDate: "2099-01-15T18:30:00.000Z",
		venueId: "venue-1",
		capacity: 100,
		price: 50,
		categoryId: "tech",
		imageUrl: "http://example.com/image.jpg",
	};

	it("should return 201 with the ID of the created event (organizer)", async () => {
		const { cookie, userId } = await registerAndLogin("organizer");

		const response = await request(app).post("/events").set("Cookie", cookie).send(validBody);

		expect(response.status).toBe(201);
		expect(response.body).toEqual({ success: true, data: { id: expect.any(String) } });

		const event = await container.resolve("eventRepository").findById(response.body.data.id);
		expect(event!.props.organizerId).toBe(userId);
	});

	it("should return 201 for an admin", async () => {
		const { cookie } = await registerAndLogin("admin");

		const response = await request(app).post("/events").set("Cookie", cookie).send(validBody);

		expect(response.status).toBe(201);
	});

	it("should return 403 for a participant", async () => {
		const { cookie } = await registerAndLogin("participant");

		const response = await request(app).post("/events").set("Cookie", cookie).send(validBody);

		expect(response.status).toBe(403);
		expect(response.body.error).toEqual({ message: "Accès refusé", code: 403 });
	});

	it("should return 401 if the user is not authenticated", async () => {
		const response = await request(app).post("/events").send(validBody);

		expect(response.status).toBe(401);
	});

	it("should return 401 if the token is expired", async () => {
		const { userId, email } = await registerAndLogin("organizer");
		const expiredToken = jwt.sign({ userId, email, role: "organizer" }, getEnv("JWT_SECRET"), {
			expiresIn: -10,
		});

		const response = await request(app)
			.post("/events")
			.set("Cookie", `token=${expiredToken}`)
			.send(validBody);

		expect(response.status).toBe(401);
		expect(response.body.error.message).toBe("Token expiré");
	});

	it("should return 400 if the request body is invalid", async () => {
		const { cookie } = await registerAndLogin("organizer");

		const response = await request(app)
			.post("/events")
			.set("Cookie", cookie)
			.send({ ...validBody, capacity: -3, startDate: "pas une date" });

		expect(response.status).toBe(400);
		expect(response.body.success).toBe(false);
	});

	it("should return 400 if a business rule is broken (unknown category)", async () => {
		const { cookie } = await registerAndLogin("organizer");

		const response = await request(app)
			.post("/events")
			.set("Cookie", cookie)
			.send({ ...validBody, categoryId: "cooking" });

		expect(response.status).toBe(400);
		expect(response.body.error.message).toBe("Category does not exist");
	});

	it("should return 400 if the JSON body is malformed", async () => {
		const response = await request(app)
			.post("/events")
			.set("Content-Type", "application/json")
			.send("{ invalid json");

		expect(response.status).toBe(400);
		expect(response.body.error.message).toBe("Malformed JSON body");
	});
});
