import { describe, test, expect, vi, beforeEach } from "vitest";
import type { ExportDataOptions } from "../src/utils/exporter";

// Mock Blob and DOM anchor element for Node environment
class MockBlob {
  public content: string[];
  public type: string;
  constructor(content: string[], options: { type?: string }) {
    this.content = content;
    this.type = options?.type || "";
  }
  async text() {
    return this.content.join("");
  }
}

function setupDOM() {
  const createObjectURLSpy = vi.fn().mockReturnValue("blob:mock-url");
  const revokeObjectURLSpy = vi.fn();
  const clickSpy = vi.fn();

  const fakeDocument = {
    createElement: (tag: string) => {
      const el: any = {
        tagName: tag.toUpperCase(),
        href: "",
        download: "",
        click: clickSpy
      };
      return el;
    },
    body: {
      appendChild: vi.fn(),
      removeChild: vi.fn()
    }
  };

  Object.defineProperty(globalThis, "Blob", { value: MockBlob, configurable: true, writable: true });
  Object.defineProperty(globalThis, "document", { value: fakeDocument, configurable: true, writable: true });
  Object.defineProperty(globalThis, "URL", {
    value: {
      createObjectURL: createObjectURLSpy,
      revokeObjectURL: revokeObjectURLSpy
    },
    configurable: true,
    writable: true
  });

  return { createObjectURLSpy, revokeObjectURLSpy, clickSpy };
}

import { exportTokenizationJSON, exportTokenizationCSV } from "../src/utils/exporter";

describe("JSON & CSV Exporter Engine (AC-5)", () => {
  let mockExportData: ExportDataOptions;
  let domSpies: { createObjectURLSpy: any; revokeObjectURLSpy: any; clickSpy: any };

  beforeEach(() => {
    mockExportData = {
      model: "gpt-4o",
      mode: "raw",
      text: "Hello World!",
      stats: {
        tokens: 3,
        chars: 12,
        words: 2,
        bytes: 12
      },
      tokenIds: [15339, 1917, 0],
      segments: [
        { text: "Hello", tokens: [{ id: 15339, idx: 0 }] },
        { text: " World", tokens: [{ id: 1917, idx: 1 }] },
        { text: "!", tokens: [{ id: 0, idx: 2 }] }
      ]
    };

    domSpies = setupDOM();
  });

  test("covers AC-5: exports tokenization breakdown as JSON file blob download", () => {
    exportTokenizationJSON(mockExportData);

    expect(domSpies.createObjectURLSpy).toHaveBeenCalled();
    const blobArg = domSpies.createObjectURLSpy.mock.calls[0][0] as MockBlob;
    expect(blobArg.type).toBe("application/json");

    expect(domSpies.clickSpy).toHaveBeenCalled();
    expect(domSpies.revokeObjectURLSpy).toHaveBeenCalledWith("blob:mock-url");
  });

  test("covers AC-5: exports tokenization breakdown as CSV file blob download", () => {
    exportTokenizationCSV(mockExportData);

    expect(domSpies.createObjectURLSpy).toHaveBeenCalled();
    const blobArg = domSpies.createObjectURLSpy.mock.calls[0][0] as MockBlob;
    expect(blobArg.type).toBe("text/csv;charset=utf-8;");

    expect(domSpies.clickSpy).toHaveBeenCalled();
    expect(domSpies.revokeObjectURLSpy).toHaveBeenCalledWith("blob:mock-url");
  });

  test("covers AC-5: correctly formats CSV escaping quotes, newlines, and special characters", async () => {
    const dataWithQuotes: ExportDataOptions = {
      model: "gpt-4o",
      mode: "raw",
      text: 'Hello "World"\nNext line',
      stats: {
        tokens: 1,
        chars: 24,
        words: 4,
        bytes: 24
      },
      tokenIds: [1234],
      segments: [
        { text: 'Hello "World"\nNext line', tokens: [{ id: 1234, idx: 0 }] }
      ]
    };

    exportTokenizationCSV(dataWithQuotes);
    const blobArg = domSpies.createObjectURLSpy.mock.calls[0][0] as MockBlob;
    const text = await blobArg.text();

    expect(text).toContain("index,token_id,subword_text,byte_length");
    expect(text).toContain('""World""'); // Double quote escaping in CSV
  });
});
