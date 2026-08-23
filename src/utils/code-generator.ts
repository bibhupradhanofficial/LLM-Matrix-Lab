// src/utils/code-generator.ts
// Generates production-ready code snippets across Python (tiktoken, transformers), JS/TS, LangChain, and LlamaIndex

export interface CodeSnippetOptions {
  model: string;
  text: string;
  mode?: "raw" | "chat";
}

/**
 * Escapes text for Python string multiline literal (triple quotes)
 */
function formatPythonString(str: string): string {
  if (str.includes("\n") || str.includes('"')) {
    const escaped = str.replace(/\\/g, "\\\\").replace(/"""/g, '\\"\\"\\"');
    return `"""${escaped}"""`;
  }
  return `"${str.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

/**
 * Escapes text for JS string literal
 */
function formatJsString(str: string): string {
  if (str.includes("\n") || str.includes("`")) {
    const escaped = str.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\${/g, "\\${");
    return `\`${escaped}\``;
  }
  return `"${str.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

/**
 * Maps model selector ID to canonical HuggingFace model repo name
 */
function mapHuggingFaceModel(model: string): string {
  if (model.includes("Llama-3")) return "meta-llama/Meta-Llama-3-8B-Instruct";
  if (model.includes("DeepSeek")) return "deepseek-ai/DeepSeek-R1-Distill-Qwen-8B";
  if (model.includes("gemma")) return "google/gemma-7b";
  if (model.includes("Qwen")) return "Qwen/Qwen2.5-7B-Instruct";
  if (model.includes("mistral")) return "mistralai/Mistral-7B-Instruct-v0.2";
  if (model.includes("bert")) return "google-bert/bert-base-uncased";
  if (model.includes("gpt2")) return "openai-community/gpt2";
  if (model.includes("/")) return model;
  return `meta-llama/Meta-Llama-3-8B-Instruct`;
}

/**
 * 1. Python (tiktoken) Code Generator
 */
export function generateTiktokenPythonSnippet(options: CodeSnippetOptions): string {
  const { model, text } = options;
  const pyText = formatPythonString(text || "Welcome to LLM Matrix Lab: Multi-Model Tokenizer, Neural Network, & 3D LLM Visualization!");

  let encodingMethod = `encoding = tiktoken.encoding_for_model("${model}")`;
  if (model === "gpt-4o" || model === "o200k_base") {
    encodingMethod = `# gpt-4o uses the o200k_base BPE vocabulary encoding\nencoding = tiktoken.get_encoding("o200k_base")`;
  } else if (model === "cl100k_base" || model === "p50k_base" || model === "r50k_base") {
    encodingMethod = `encoding = tiktoken.get_encoding("${model}")`;
  }

  return `import tiktoken

# 1. Initialize tokenizer encoding for selected model
${encodingMethod}

# 2. Input text prompt
prompt = ${pyText}

# 3. Encode input text into integer token IDs
token_ids = encoding.encode(prompt)
print(f"Total Tokens: {len(token_ids)}")
print(f"Token IDs: {token_ids}")

# 4. Decode individual token IDs back to human-readable subword text
subwords = [encoding.decode([tid]) for tid in token_ids]
for i, (tid, subword) in enumerate(zip(token_ids, subwords)):
    print(f"Token {i:03d} | ID: {tid:<6d} | Text: {repr(subword)}")
`;
}

/**
 * 2. Python (transformers - Hugging Face) Code Generator
 */
export function generateTransformersPythonSnippet(options: CodeSnippetOptions): string {
  const { model, text } = options;
  const hfRepo = mapHuggingFaceModel(model);
  const pyText = formatPythonString(text || "Welcome to LLM Matrix Lab: Multi-Model Tokenizer, Neural Network, & 3D LLM Visualization!");

  return `from transformers import AutoTokenizer

# 1. Load Hugging Face tokenizer for model repository
model_id = "${hfRepo}"
tokenizer = AutoTokenizer.from_pretrained(model_id, trust_remote_code=True)

# 2. Input prompt
prompt = ${pyText}

# 3. Encode prompt to token IDs
token_ids = tokenizer.encode(prompt, add_special_tokens=False)
print(f"Total Tokens: {len(token_ids)}")
print(f"Token IDs: {token_ids}")

# 4. Convert token IDs to individual subword tokens
tokens = tokenizer.convert_ids_to_tokens(token_ids)
for i, (tid, tok) in enumerate(zip(token_ids, tokens)):
    # Decode single token safely
    decoded_str = tokenizer.decode([tid])
    print(f"Token {i:03d} | ID: {tid:<6d} | Token: {repr(tok):<15s} | Decoded: {repr(decoded_str)}")
`;
}

/**
 * 3. JavaScript / TypeScript Code Generator
 */
export function generateJavaScriptSnippet(options: CodeSnippetOptions): string {
  const { model, text } = options;
  const jsText = formatJsString(text || "Welcome to LLM Matrix Lab: Multi-Model Tokenizer, Neural Network, & 3D LLM Visualization!");

  if (model.startsWith("gpt") || model.includes("cl100k") || model.includes("o200k")) {
    const encName = model === "gpt-4o" ? "o200k_base" : "cl100k_base";
    return `import { getEncoding } from "js-tiktoken";
// Or Node.js: const { getEncoding } = require("js-tiktoken");

// 1. Initialize Tiktoken encoding
const encoding = getEncoding("${encName}");

// 2. Input text prompt
const prompt = ${jsText};

// 3. Encode string to numeric token IDs
const tokenIds = encoding.encode(prompt);
console.log(\`Total Tokens: \${tokenIds.length}\`);
console.log("Token IDs:", tokenIds);

// 4. Inspect subword text per token
tokenIds.forEach((id, index) => {
  const subword = encoding.decode([id]);
  console.log(\`Token \${index} | ID: \${id} | Subword: "\${subword}"\`);
});
`;
  }

  const hfRepo = mapHuggingFaceModel(model);
  return `import { AutoTokenizer } from "@huggingface/transformers";

async function main() {
  // 1. Load Hugging Face WebAssembly Tokenizer
  const tokenizer = await AutoTokenizer.from_pretrained("${hfRepo}");

  // 2. Input text prompt
  const prompt = ${jsText};

  // 3. Encode text into token IDs
  const { input_ids } = await tokenizer(prompt, { add_special_tokens: false });
  const tokenIds = Array.from(input_ids.data);
  console.log(\`Total Tokens: \${tokenIds.length}\`);
  console.log("Token IDs:", tokenIds);
}

main().catch(console.error);
`;
}

/**
 * 4. LangChain (Python & TypeScript) Code Generator
 */
export function generateLangChainSnippet(options: CodeSnippetOptions): string {
  const { model, text } = options;
  const pyText = formatPythonString(text || "Welcome to LLM Matrix Lab: Multi-Model Tokenizer, Neural Network, & 3D LLM Visualization!");

  return `# --- PYTHON LANGCHAIN ---
from langchain_text_splitters import TokenTextSplitter
from langchain_openai import OpenAIEmbeddings

# 1. Initialize LangChain TokenTextSplitter with exact model encoding
text_splitter = TokenTextSplitter(
    encoding_name="${model === "gpt-4o" ? "o200k_base" : "cl100k_base"}",
    chunk_size=100,
    chunk_overlap=0
)

# 2. Input text document
doc_text = ${pyText}

# 3. Split document by token budget boundaries
chunks = text_splitter.split_text(doc_text)
print(f"Generated {len(chunks)} token chunk(s):")
for idx, chunk in enumerate(chunks):
    print(f"--- Chunk {idx + 1} ---")
    print(chunk)


# --- TYPESCRIPT / JS LANGCHAIN ---
/*
import { TokenTextSplitter } from "@langchain/textsplitters";

const splitter = new TokenTextSplitter({
  encodingName: "${model === "gpt-4o" ? "o200k_base" : "cl100k_base"}",
  chunkSize: 100,
  chunkOverlap: 0,
});

const chunks = await splitter.splitText(${formatJsString(text || "Welcome to LLM Matrix Lab: Multi-Model Tokenizer, Neural Network, & 3D LLM Visualization!")});
console.log(chunks);
*/
`;
}

/**
 * 5. LlamaIndex Code Generator
 */
export function generateLlamaIndexSnippet(options: CodeSnippetOptions): string {
  const { model, text } = options;
  const pyText = formatPythonString(text || "Welcome to LLM Matrix Lab: Multi-Model Tokenizer, Neural Network, & 3D LLM Visualization!");

  return `import tiktoken
from llama_index.core.node_parser import TokenTextSplitter
from llama_index.core import Document

# 1. Configure LlamaIndex TokenTextSplitter for precision model tokenization
tokenizer_fn = tiktoken.encoding_for_model("${model.startsWith("gpt") ? model : "gpt-4o"}").encode

splitter = TokenTextSplitter(
    chunk_size=512,
    chunk_overlap=20,
    tokenizer_fn=tokenizer_fn
)

# 2. Wrap text into a LlamaIndex Document node
document = Document(text=${pyText})

# 3. Parse document into token-aware nodes
nodes = splitter.get_nodes_from_documents([document])

print(f"Total LlamaIndex Nodes Created: {len(nodes)}")
for i, node in enumerate(nodes):
    print(f"Node {i + 1} | Content ({len(tokenizer_fn(node.text))} tokens):")
    print(node.text[:100] + "...")
`;
}
