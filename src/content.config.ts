import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const articles = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/articles" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    publishedDate: z.string(),
    author: z.string().default("LLM Matrix Lab Editorial Team"),
    category: z.string(),
    readTime: z.string(),
    featured: z.boolean().default(false),
    tags: z.array(z.string()).default([]),
    relatedToolUrl: z.string().optional(),
    relatedToolLabel: z.string().optional(),
  }),
});

export const collections = { articles };
