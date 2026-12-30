import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";

import App from "./App";
import AuthProvider from "./context/authProvider";
import http from "./services/httpService";

vi.mock("./services/httpService", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
    setJwt: vi.fn(),
  },
}));

const action = { _id: "g1", name: "Action" };
const comedy = { _id: "g2", name: "Comedy" };
const movie = (_id, title, genre, numberInStock = 5) => ({
  _id,
  title,
  genre,
  numberInStock,
  dailyRentalRate: 2,
});
const alice = { _id: "c1", name: "Alice Johnson", phone: "555-0101" };

const responses = {
  "/genres": [action, comedy],
  "/movies": [
    movie("m1", "Airplane", comedy),
    movie("m2", "Die Hard", action),
    movie("m3", "Gone Girl", action, 0),
    movie("m4", "Terminator", action),
    movie("m5", "The Hangover", comedy),
  ],
  "/movies/m1": movie("m1", "Airplane", comedy),
  "/customers": [alice],
  "/rentals": [
    {
      _id: "r1",
      customer: alice,
      movie: { _id: "m2", title: "Die Hard", dailyRentalRate: 2 },
      dateOut: "2026-01-10T12:00:00.000Z",
    },
  ],
};

const httpError = (status, data) =>
  Object.assign(new Error(), { isAxiosError: true, response: { status, data } });

const jwt = (payload) => `x.${btoa(JSON.stringify(payload))}.x`;

function renderApp(path, user) {
  if (user) localStorage.setItem("token", jwt(user));

  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  );

  return userEvent.setup();
}

const titles = () =>
  within(screen.getByRole("table"))
    .getAllByRole("link")
    .map((link) => link.textContent);

const button = (name) => screen.getByRole("button", { name });

beforeEach(() => {
  localStorage.clear();
  vi.resetAllMocks();
  http.get.mockImplementation(async (url) => {
    if (!(url in responses)) throw httpError(404, "Not found.");
    return { data: responses[url] };
  });
});

describe("movies", () => {
  it("shows the first page, without the actions that need a login", async () => {
    renderApp("/");

    await screen.findByText("Showing 5 movies in the database.");
    expect(titles()).toEqual([
      "Airplane",
      "Die Hard",
      "Gone Girl",
      "Terminator",
    ]);
    expect(screen.queryByText("New Movie")).not.toBeInTheDocument();
    expect(screen.queryByText("Delete")).not.toBeInTheDocument();
  });

  it("paginates, sorts, filters by genre and searches", async () => {
    const user = renderApp("/movies");
    await screen.findByRole("table");

    await user.click(button("2"));
    expect(titles()).toEqual(["The Hangover"]);

    await user.click(button("Title"));
    await user.click(button("1"));
    expect(titles()[0]).toBe("The Hangover");

    await user.click(button("Comedy"));
    expect(titles()).toEqual(["The Hangover", "Airplane"]);

    await user.type(screen.getByLabelText("Search"), "die");
    expect(titles()).toEqual(["Die Hard"]);
    expect(button("All Genres")).toHaveClass("active");
  });

  it("goes back a page after deleting the only movie of the last one", async () => {
    const user = renderApp("/movies", { name: "Admin", isAdmin: true });
    await screen.findByRole("table");
    await user.click(button("2"));

    await user.click(button("Delete"));

    expect(http.delete).toHaveBeenCalledWith("/movies/m5");
    expect(titles()).toHaveLength(4);
  });

  it("puts the movie back if the server refuses to delete it", async () => {
    http.delete.mockRejectedValue(httpError(403, "Access denied."));
    const user = renderApp("/movies", { name: "Admin", isAdmin: true });
    await screen.findByRole("table");

    await user.click(screen.getAllByRole("button", { name: "Delete" })[0]);

    expect(await screen.findByText("Access denied.")).toBeInTheDocument();
    expect(titles()).toContain("Airplane");
  });
});

describe("login", () => {
  it("returns to the page that required the login", async () => {
    http.post.mockResolvedValue({ data: jwt({ name: "Mosh" }) });
    const user = renderApp("/customers");

    expect(button("Login")).toBeDisabled();
    await user.type(screen.getByLabelText("Username"), "mosh@vidly.com");
    await user.type(screen.getByLabelText("Password"), "12345");
    await user.click(button("Login"));

    expect(
      await screen.findByRole("heading", { name: "Customers" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Mosh" })).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBeTruthy();
  });

  it("shows the error sent by the server", async () => {
    http.post.mockRejectedValue(httpError(400, "Invalid email or password."));
    const user = renderApp("/login");

    await user.type(screen.getByLabelText("Username"), "mosh@vidly.com");
    await user.type(screen.getByLabelText("Password"), "wrong");
    await user.click(button("Login"));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Invalid email or password.",
    );
  });

  it("leaves the protected page on logout", async () => {
    const user = renderApp("/customers", { name: "Mosh" });
    await screen.findByRole("table");

    await user.click(button("Logout"));

    expect(screen.getByRole("heading", { name: "Login" })).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBeNull();
  });
});

describe("forms", () => {
  it("validates while typing and saves the changed movie", async () => {
    http.put.mockResolvedValue({ data: {} });
    const user = renderApp("/movies/m1", { name: "Mosh" });
    const title = await screen.findByLabelText("Title");
    expect(title).toHaveValue("Airplane");

    await user.clear(title);
    await user.type(title, "Air");
    expect(screen.getByText(/at least 5 characters/)).toBeInTheDocument();
    expect(button("Save")).toBeDisabled();

    await user.type(title, "plane!");
    await user.click(button("Save"));

    expect(http.put).toHaveBeenCalledWith("/movies/m1", {
      title: "Airplane!",
      genreId: "g2",
      numberInStock: 5,
      dailyRentalRate: 2,
    });
    await screen.findByRole("table");
  });

  it("shows Not Found for a movie that does not exist", async () => {
    renderApp("/movies/unknown", { name: "Mosh" });

    expect(await screen.findByText("Not Found")).toBeInTheDocument();
  });

  it("creates a gold customer", async () => {
    http.post.mockResolvedValue({ data: {} });
    const user = renderApp("/customers/new", { name: "Mosh" });

    await user.type(await screen.findByLabelText("Name"), "Carla Mendes");
    await user.type(screen.getByLabelText("Phone"), "555-0103");
    await user.click(screen.getByLabelText("Gold"));
    await user.click(button("Save"));

    expect(http.post).toHaveBeenCalledWith("/customers", {
      name: "Carla Mendes",
      phone: "555-0103",
      isGold: true,
    });
  });

  it("offers only the movies in stock for a new rental", async () => {
    http.post.mockResolvedValue({ data: {} });
    const user = renderApp("/rentals/new", { name: "Mosh" });
    const movies = await screen.findByLabelText("Movie");
    expect(within(movies).queryByText(/Gone Girl/)).not.toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Customer"), "c1");
    await user.selectOptions(movies, "m2");
    await user.click(button("Save"));

    expect(http.post).toHaveBeenCalledWith("/rentals", {
      customerId: "c1",
      movieId: "m2",
    });
  });
});

describe("rentals", () => {
  it("returns a movie and shows the fee", async () => {
    http.post.mockResolvedValue({
      data: {
        ...responses["/rentals"][0],
        dateReturned: "2026-01-13T12:00:00.000Z",
        rentalFee: 6,
      },
    });
    const user = renderApp("/rentals", { name: "Mosh" });
    await screen.findByRole("table");

    await user.click(button("Return"));

    expect(http.post).toHaveBeenCalledWith("/returns", {
      customerId: "c1",
      movieId: "m2",
    });
    expect(await screen.findByText("$6.00")).toBeInTheDocument();
    await waitFor(() =>
      expect(
        screen.queryByRole("button", { name: "Return" }),
      ).not.toBeInTheDocument(),
    );
  });
});
