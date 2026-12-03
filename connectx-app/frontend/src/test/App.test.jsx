import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import App from "../App";

describe("ConnectX Frontend", () => {
  it("renders landing page with ConnectX branding and CTAs", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByText(/connect globally/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /create your account/i })).toBeInTheDocument();
  });

  it("renders login form", () => {
    render(
      <MemoryRouter initialEntries={["/login"]}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByText(/welcome back/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/aryan or aryan@example\.com/i)).toBeInTheDocument();
  });
});
