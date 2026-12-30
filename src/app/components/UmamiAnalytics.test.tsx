import { render } from "@testing-library/react";
import type { ScriptHTMLAttributes } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

const scriptSpy = vi.fn();

vi.mock("next/script", () => ({
  default: (props: ScriptHTMLAttributes<HTMLScriptElement> & { strategy?: string }) => {
    scriptSpy(props);
    return <script data-testid="umami-script" {...props} />;
  },
}));

import UmamiAnalytics from "./UmamiAnalytics";

afterEach(() => {
  scriptSpy.mockClear();
  vi.unstubAllEnvs();
});

describe("UmamiAnalytics", () => {
  it("renders nothing outside production", () => {
    const { container } = render(<UmamiAnalytics />);
    expect(container.innerHTML).toBe("");
    expect(scriptSpy).not.toHaveBeenCalled();
  });

  it("renders the Umami Cloud script with afterInteractive strategy in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    render(<UmamiAnalytics />);

    expect(scriptSpy).toHaveBeenCalledWith({
      src: "https://cloud.umami.is/script.js",
      "data-website-id": "b1c0b620-2e15-441c-bfa9-549d95c6e362",
      strategy: "afterInteractive",
    });
  });

  it("supports env overrides for script URL, website ID, and domains", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_UMAMI_SCRIPT_URL", "/stats/script.js");
    vi.stubEnv("NEXT_PUBLIC_UMAMI_WEBSITE_ID", "custom-id");
    vi.stubEnv("NEXT_PUBLIC_UMAMI_DOMAINS", "baithak.abhaydesu.me");
    render(<UmamiAnalytics />);

    expect(scriptSpy).toHaveBeenCalledWith({
      src: "/stats/script.js",
      "data-website-id": "custom-id",
      "data-domains": "baithak.abhaydesu.me",
      strategy: "afterInteractive",
    });
  });
});
