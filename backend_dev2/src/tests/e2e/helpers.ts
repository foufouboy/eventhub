import request from "supertest";
import app from "../../api/app";
import { UserRole } from "../../domain/entities/user";

let counter = 0;

export const registerAndLogin = async (role: UserRole) => {
	const email = `user${++counter}-${role}@eventhub.dev`;
	const password = "secret123";

	await request(app)
		.post("/auth/register")
		.send({ email, password, firstname: "Test", lastname: "User", role });

	const response = await request(app).post("/auth/login").send({ email, password });
	const cookie = response.headers["set-cookie"] as unknown as string[];

	return { cookie, userId: response.body.data.id as string, email };
};
