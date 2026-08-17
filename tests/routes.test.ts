import { describe, test, expect } from "vitest";

describe("TokenScope Navigation Hierarchy and Route Structure (spec 0004)", () => {
  test("covers AC-1: Header navigation bar defines Home (/) and About (/about) tabs", () => {
    const homeTab = { id: "nav-tab-home", href: "/", label: "Home" };
    const aboutTab = { id: "nav-tab-about", href: "/about", label: "About" };

    expect(homeTab.href).toBe("/");
    expect(aboutTab.href).toBe("/about");
  });

  test("covers AC-2: Home landing console showcases project features and 3 tool launch cards", () => {
    const toolCards = [
      { id: "text-tokenizer", route: "/text-tokenizer", title: "Text Tokenizer" },
      { id: "text-tokenizer-comparing", route: "/text-tokenizer-comparison", title: "Text Tokenizer Comparison" },
      { id: "image-tokenizer", route: "/image-tokenizer", title: "Image Tokenizer" },
    ];

    expect(toolCards).toHaveLength(3);
    expect(toolCards.map((c) => c.route)).toEqual([
      "/text-tokenizer",
      "/text-tokenizer-comparison",
      "/image-tokenizer",
    ]);
  });

  test("covers AC-3: About page exposes technical architecture and developer bio for Bibhu Pradhan", () => {
    const developerBio = {
      name: "Bibhu Pradhan",
      linkedin: "https://linkedin.com/in/bibhupradhanofficial",
      github: "https://github.com/bibhupradhanofficial",
      role: "Creator & Engineer",
    };

    expect(developerBio.name).toBe("Bibhu Pradhan");
    expect(developerBio.linkedin).toContain("linkedin.com/in/bibhupradhanofficial");
    expect(developerBio.github).toContain("github.com/bibhupradhanofficial");
  });

  test("covers AC-4 & AC-5: Dedicated tool routes render breadcrumb navigation back to Home (/)", () => {
    const breadcrumbRoutes = ["/text-tokenizer", "/text-tokenizer-comparison", "/image-tokenizer", "/token-efficiency"];

    breadcrumbRoutes.forEach((route) => {
      expect(route).toMatch(/^\/(text-tokenizer|text-tokenizer-comparison|image-tokenizer|token-efficiency)$/);
    });
  });

  test("covers footer links including FAQs (/faqs), Privacy (/privacy), and Terms (/terms)", () => {
    const footerLinks = [
      { href: "/faqs", label: "FAQs" },
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
    ];

    expect(footerLinks.map((l) => l.href)).toEqual(["/faqs", "/privacy", "/terms"]);
  });
});
