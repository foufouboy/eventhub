import request from "supertest";
import app from "../../api/app";

describe("Auth endpoints", () => {
	const alice = {
		email: "alice@eventhub.dev",
		password: "secret123",
		firstname: "Alice",
		lastname: "Martin",
		role: "organizer",
	};

	describe("POST /auth/register", () => {
		it("should return 201 with the ID of the registered user", async () => {
			const response = await request(app).post("/auth/register").send(alice);

			expect(response.status).toBe(201);
			expect(response.body).toEqual({ success: true, data: { id: expect.any(String) } });
		});

		it("should return 409 if the email is already used", async () => {
			const response = await request(app).post("/auth/register").send(alice);

			expect(response.status).toBe(409);
			expect(response.body.error).toEqual({ message: "Cet email est déjà utilisé", code: 409 });
		});

		it("should return 400 if the body is invalid", async () => {
			const response = await request(app)
				.post("/auth/register")
				.send({ ...alice, email: "pas-un-email", role: "superadmin" });

			expect(response.status).toBe(400);
			expect(response.body.success).toBe(false);
		});
	});

	describe("POST /auth/login", () => {
		it("should return 200, the user, and set an httpOnly cookie", async () => {
			const response = await request(app)
				.post("/auth/login")
				.send({ email: alice.email, password: alice.password });

			expect(response.status).toBe(200);
			expect(response.body.data).toMatchObject({ email: alice.email, role: "organizer" });
			expect(response.body.data).not.toHaveProperty("password");

			const cookie = (response.headers["set-cookie"] as unknown as string[])[0];
			expect(cookie).toMatch(/^token=/);
			expect(cookie).toContain("HttpOnly");
			expect(cookie).toContain("SameSite=Lax");
		});

		it("should not return the token in the body", async () => {
			const response = await request(app)
				.post("/auth/login")
				.send({ email: alice.email, password: alice.password });

			expect(JSON.stringify(response.body)).not.toContain("token");
		});

		it("should return 401 with a wrong password", async () => {
			const response = await request(app)
				.post("/auth/login")
				.send({ email: alice.email, password: "wrong-password" });

			expect(response.status).toBe(401);
			expect(response.headers["set-cookie"]).toBeUndefined();
		});
	});

	describe("GET /auth/me", () => {
		it("should return the current user when the cookie is sent", async () => {
			const login = await request(app)
				.post("/auth/login")
				.send({ email: alice.email, password: alice.password });

			const response = await request(app)
				.get("/auth/me")
				.set("Cookie", login.headers["set-cookie"]);

			expect(response.status).toBe(200);
			expect(response.body.data).toMatchObject({ email: alice.email, firstname: "Alice" });
		});

		it("should return 401 without cookie", async () => {
			const response = await request(app).get("/auth/me");

			expect(response.status).toBe(401);
			expect(response.body.error.message).toBe("Authentification requise");
		});

		it("should return 401 with a forged token", async () => {
			const response = await request(app).get("/auth/me").set("Cookie", "token=forged.jwt.token");

			expect(response.status).toBe(401);
			expect(response.body.error.message).toBe("Token invalide");
		});
	});

	describe("POST /auth/logout", () => {
		it("should clear the auth cookie", async () => {
			const response = await request(app).post("/auth/logout");

			expect(response.status).toBe(200);
			const cookie = (response.headers["set-cookie"] as unknown as string[])[0];
			expect(cookie).toMatch(/^token=;/);
		});
	});
});
