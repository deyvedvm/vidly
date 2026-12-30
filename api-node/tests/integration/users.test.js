import request from "supertest";

import app from "../../app.js";
import { User } from "../../models/user.js";

describe("/api/users and /api/auth", () => {
  const user = { name: "Mosh", email: "mosh@vidly.com", password: "12345" };

  const register = (body = user) => request(app).post("/api/users").send(body);
  const login = (body) => request(app).post("/api/auth").send(body);

  it("should register the user and expose the token to the browser", async () => {
    const res = await register().set("Origin", "http://localhost:5173");

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ name: "Mosh", email: "mosh@vidly.com" });
    expect(res.body).not.toHaveProperty("password");
    expect(res.headers["x-auth-token"]).toBeTruthy();
    expect(res.headers["access-control-expose-headers"]).toBe("x-auth-token");
  });

  it("should hash the password", async () => {
    await register();

    const inDb = await User.findOne({ email: user.email });
    expect(inDb.password).not.toBe(user.password);
  });

  it("should not let the client register as an admin", async () => {
    const res = await register({ ...user, isAdmin: true });

    expect(res.status).toBe(400);
  });

  it("should return 400 if the email is taken, even at the same time", async () => {
    const responses = await Promise.all([register(), register()]);

    expect(responses.map((r) => r.status).sort()).toEqual([200, 400]);
    expect(responses.find((r) => r.status === 400).text).toBe(
      "User already registered.",
    );
  });

  it("should log in with valid credentials only", async () => {
    await register();
    const { email, password } = user;

    const valid = await login({ email, password });
    const wrongPassword = await login({ email, password: "wrong" });
    const wrongEmail = await login({ email: "other@vidly.com", password });

    expect(valid.status).toBe(200);
    expect(wrongPassword.status).toBe(400);
    expect(wrongEmail.text).toBe(wrongPassword.text);
  });

  it("should return 400 if there is no body or the JSON is malformed", async () => {
    const noBody = await request(app).post("/api/auth");
    const malformed = await request(app)
      .post("/api/auth")
      .set("Content-Type", "application/json")
      .send("{oops");

    expect(noBody.status).toBe(400);
    expect(malformed.status).toBe(400);
  });

  it("should return the current user without the password", async () => {
    const { headers } = await register();

    const res = await request(app)
      .get("/api/users/me")
      .set("x-auth-token", headers["x-auth-token"]);

    expect(res.body.email).toBe(user.email);
    expect(res.body).not.toHaveProperty("password");
  });
});
