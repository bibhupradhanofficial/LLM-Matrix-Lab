// src/utils/exporter.ts
// Handles exporting tokenization breakdowns as JSON and CSV report files

export interface ExportDataOptions {
  model: string;
  mode: "raw" | "chat";
  text: string;
  stats: {
    tokens: number;
    chars: number;
    words: number;
    bytes: number;
  };
  tokenIds: number[];
  segments?: { text: string; tokens: { id: number; idx: number }[] }[];
}

/**
 * Downloads a Blob as a file in the user's browser
 */
function downloadBlob(content: string, filename: string, mimeType: string): void {
  if (typeof document === "undefined") return;

  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

/**
 * Generates and downloads tokenization breakdown as JSON
 */
export function exportTokenizationJSON(data: ExportDataOptions): void {
  const tokenSequence = (data.tokenIds || []).map((id, index) => {
    let subword = "";
    if (data.segments) {
      for (const seg of data.segments) {
        const found = seg.tokens.find((t) => t.idx === index);
        if (found) {
          subword = seg.text;
          break;
        }
      }
    }
    const byteLength = new TextEncoder().encode(subword).length;

    return {
      index,
      token_id: id,
      subword: subword || String(id),
      byte_length: byteLength,
    };
  });

  const report = {
    metadata: {
      app: "LLM Matrix Lab",
      version: "1.0.0",
      timestamp: new Date().toISOString(),
      model: data.model,
      mode: data.mode,
      stats: {
        token_count: data.stats.tokens,
        character_count: data.stats.chars,
        word_count: data.stats.words,
        byte_count: data.stats.bytes,
      },
    },
    input_text: data.text,
    token_sequence: tokenSequence,
  };

  const jsonString = JSON.stringify(report, null, 2);
  const sanitizedModel = data.model.replace(/[^a-zA-Z0-9_-]/g, "_");
  const filename = `tokenization_report_${sanitizedModel}.json`;
  downloadBlob(jsonString, filename, "application/json");
}

/**
 * Generates and downloads tokenization breakdown as CSV
 */
export function exportTokenizationCSV(data: ExportDataOptions): void {
  const headers = ["index", "token_id", "subword_text", "byte_length"];
  const rows: string[] = [headers.join(",")];

  (data.tokenIds || []).forEach((id, index) => {
    let subword = "";
    if (data.segments) {
      for (const seg of data.segments) {
        const found = seg.tokens.find((t) => t.idx === index);
        if (found) {
          subword = seg.text;
          break;
        }
      }
    }
    const byteLength = new TextEncoder().encode(subword).length;
    // CSV escape quotes
    const escapedSubword = `"${subword.replace(/"/g, '""')}"`;

    rows.push([index, id, escapedSubword, byteLength].join(","));
  });

  const csvString = rows.join("\n");
  const sanitizedModel = data.model.replace(/[^a-zA-Z0-9_-]/g, "_");
  const filename = `tokenization_report_${sanitizedModel}.csv`;
  downloadBlob(csvString, filename, "text/csv;charset=utf-8;");
}
