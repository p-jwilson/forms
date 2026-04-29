import request from "supertest";
import { describe, it, expect, vi, beforeEach } from "vitest";

const sendMock = vi.fn();

vi.mock("./db.js", () => {
  return {
    db: { send: sendMock },
    TABLE_NAME: "FormSubmissions",
    CATEGORY_INDEX: "category-index",
  };
});

const { default: app } = await import("./app.js");

describe("Signup API", () => {
  beforeEach(() => {
    sendMock.mockReset();
  });

  describe("GET /signups", () => {
    it("returns 200 and signup data", async () => {
      sendMock.mockResolvedValueOnce({
        Items: [
          {
            id: "1",
            name: "Paul",
            email: "paul@example.com",
            phone: "4045551234",
            category: "school",
          },
        ],
      });

      const res = await request(app).get("/signups");

      expect(res.status).toBe(200);
      expect(res.body).toEqual([
        {
          id: "1",
          name: "Paul",
          email: "paul@example.com",
          phone: "4045551234",
          category: "school",
        },
      ]);
    });

    it("returns 500 when database fails", async () => {
      sendMock.mockRejectedValueOnce(new Error("db error"));

      const res = await request(app).get("/signups");

      expect(res.status).toBe(500);
      expect(res.body.message).toBe("Failed to retrieve signups.");
    });
  });

  it("returns 201 when signup is created", async () => {
    sendMock.mockResolvedValueOnce({});

    const res = await request(app).post("/signups").send({
      name: "Paul",
      email: "paul@example.com",
      phone: "4045551234",
      category: "school",
    });

    expect(res.status).toBe(201);
    expect(res.body.name).toBe("Paul");
    expect(res.body.email).toBe("paul@example.com");
    expect(res.body.phone).toBe("4045551234");
    expect(res.body.category).toBe("school");
    expect(res.body.id).toBeDefined();
    expect(res.body.createdAt).toBeDefined();
  }, 10000);

  it("returns 400 for invalid form data", async () => {
    const res = await request(app).post("/signups").send({
      name: "",
      email: "bad-email",
      phone: "123",
      category: "",
    });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Invalid form submission.");
    expect(res.body.errors.name).toBeDefined();
    expect(res.body.errors.email).toBeDefined();
    expect(res.body.errors.phone).toBeDefined();
    expect(res.body.errors.category).toBeDefined();
  });
});

describe("GET /signups/category/:category", () => {
  it("returns 200 and filtered signup data", async () => {
    sendMock.mockResolvedValueOnce({
      Items: [
        {
          id: "1",
          name: "Paul",
          email: "paul@example.com",
          phone: "4045551234",
          category: "school",
        },
      ],
    });

    const res = await request(app).get("/signups/category/school");

    expect(res.status).toBe(200);
    expect(res.body[0].category).toBe("school");
  });

  it("returns 400 for invalid category", async () => {
    const res = await request(app).get("/signups/category/fake");

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Invalid category.");
  });
});
