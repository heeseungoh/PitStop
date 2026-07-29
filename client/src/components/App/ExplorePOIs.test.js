import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import ExplorePOIs from "./ExplorePOIs";

beforeEach(() => {
  Storage.prototype.getItem = jest.fn((key) => {
    if (key === "user_id") return "2";
    return null;
  });

  global.fetch = jest.fn((url) => {
    if (url === "/api/cities") {
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            success: true,
            cities: ["Toronto"],
          }),
      });
    }

    if (url === "/api/preferences/2") {
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            user_id: "2",
            preference_list: ["Food and Drink"],
          }),
      });
    }

    if (url === "/api/pois?city=Toronto") {
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve([
            {
              id: 1,
              name: "Museum A",
              category: "Museums",
              city: "Toronto",
              lat: 43.65,
              lng: -79.38,
              visitDuration: 1,
              rating: 4.8,
            },
            {
              id: 2,
              name: "Cafe B",
              category: "Food and Drink",
              city: "Toronto",
              lat: 43.651,
              lng: -79.381,
              visitDuration: 1,
              rating: 4.6,
            },
          ]),
      });
    }

    return Promise.reject(new Error(`Unhandled fetch URL: ${url}`));
  });
});

afterEach(() => {
  jest.clearAllMocks();
});

test("renders preferred POIs higher in discovery results", async () => {
  render(<ExplorePOIs />);

  await waitFor(() => {
    expect(screen.getByText("Cafe B")).toBeInTheDocument();
    expect(screen.getByText("Museum A")).toBeInTheDocument();
  });

  const poiTitles = screen.getAllByRole("heading", { level: 3 });
  expect(poiTitles[0]).toHaveTextContent("Cafe B");
  expect(poiTitles[1]).toHaveTextContent("Museum A");
});