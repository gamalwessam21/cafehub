import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import type { ReactNode } from "react";
import { setRuntimeDataSourceMode } from "@/backend/config/data-source.config";
import { I18nProvider } from "@/i18n";
import { LoginPage } from "./pages/LoginPage";
import { GetStartedPage } from "@/features/onboarding/pages/GetStartedPage";
import { Pricing } from "@/features/landing/components/Pricing";

const mockNavigate = vi.fn();

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, className }: { to: string; children: ReactNode; className?: string }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
  useNavigate: () => mockNavigate,
}));

function wrap(ui: ReactNode) {
  return <I18nProvider initialLang="en">{ui}</I18nProvider>;
}

describe("Production Auth & Demo Plan Removal (API mode)", () => {
  beforeAll(() => {
    if (typeof globalThis.IntersectionObserver === "undefined") {
      globalThis.IntersectionObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
      } as unknown as typeof IntersectionObserver;
    }
  });

  afterEach(() => {
    setRuntimeDataSourceMode(null);
    vi.clearAllMocks();
  });

  it("LoginPage starts with empty fields, has no demo accounts, supports show/hide password, and links to /get-started", () => {
    setRuntimeDataSourceMode("api");
    render(wrap(<LoginPage />));

    const slugInput = screen.getByLabelText(/Café slug/i) as HTMLInputElement;
    const emailInput = screen.getByLabelText(/Email/i) as HTMLInputElement;
    const pwInput = document.getElementById("pw") as HTMLInputElement;

    expect(slugInput.value).toBe("");
    expect(emailInput.value).toBe("");
    expect(pwInput.value).toBe("");
    expect(pwInput.type).toBe("password");

    expect(screen.queryByText(/Demo accounts/i)).toBeNull();
    expect(screen.queryByText(/karim@rawaq\.cafe/i)).toBeNull();

    // Toggle password visibility
    const toggleBtn = screen.getByRole("button", { name: /Show password/i });
    fireEvent.click(toggleBtn);
    expect(pwInput.type).toBe("text");

    // Switching to Platform Admin hides tenant slug field
    const adminTab = screen.getByRole("tab", { name: /Platform Admin/i });
    fireEvent.click(adminTab);
    expect(screen.queryByLabelText(/Café slug/i)).toBeNull();

    // Link to Create Account
    const createLink = screen.getByRole("link", { name: /Create café account/i });
    expect(createLink.getAttribute("href")).toBe("/get-started");
  });

  it("GetStartedPage starts empty, omits demo prefill and Demo Plan cards in API mode, and links back to /login", () => {
    setRuntimeDataSourceMode("api");
    render(wrap(<GetStartedPage />));

    expect((screen.getByLabelText(/Full name/i) as HTMLInputElement).value).toBe("");
    expect((screen.getByLabelText(/Email/i) as HTMLInputElement).value).toBe("");
    expect(screen.queryByText(/Fill with demo details/i)).toBeNull();
    expect(screen.queryByText(/Demo plans/i)).toBeNull();
    expect(screen.queryByText(/Starter/i)).toBeNull();

    const signInLink = screen.getByRole("link", { name: /Sign in/i });
    expect(signInLink.getAttribute("href")).toBe("/login");
  });

  it("Pricing hides Demo pricing cards and DemoTag in API mode", () => {
    setRuntimeDataSourceMode("api");
    render(wrap(<Pricing />));

    expect(screen.queryByText(/Demo pricing/i)).toBeNull();
    expect(screen.queryByText(/Choose Starter/i)).toBeNull();
    expect(screen.getByRole("link", { name: /Create café account/i }).getAttribute("href")).toBe("/get-started");
    expect(screen.getByRole("link", { name: /Sign in to existing café/i }).getAttribute("href")).toBe("/login");
  });
});
