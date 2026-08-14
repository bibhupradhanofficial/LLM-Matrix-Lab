import "dotenv/config";
import { openSourceModels, tempLlama3HackGetRevision } from "~/models";
import { promises as fs } from "fs";
import { resolve } from "path";
import { z } from "zod";

async function download() {
  const apiKey = process.env.HUGGING_FACE_API_KEY;

  for (const modelName of Object.values(openSourceModels.Values)) {
    const [orgId, modelId] = z
      .tuple([z.string(), z.string()])
      .parse(modelName.split("/"));

    const rev = tempLlama3HackGetRevision(modelName);

    for (const file of ["tokenizer.json", "tokenizer_config.json"]) {
      const targetDir = resolve("public/hf", orgId, modelId);
      const targetPath = resolve(targetDir, file);

      if (await fs.stat(targetPath).catch(() => null)) {
        console.log("Skipping", targetPath);
        continue;
      }

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (apiKey) {
        headers["Authorization"] = `Bearer ${apiKey}`;
      }

      const res = await fetch(
        `https://huggingface.co/${orgId}/${modelId}/resolve/${encodeURIComponent(
          rev
        )}/${file}`,
        { headers }
      );

      if (!res.ok) {
        console.warn(`Could not fetch ${file} for ${modelName} (${res.status} ${res.statusText})`);
        continue;
      }

      await fs.mkdir(targetDir, { recursive: true });
      console.log("Writing to", targetPath);
      await fs.writeFile(targetPath, await res.text());
    }
  }
}

download().catch(console.error);
