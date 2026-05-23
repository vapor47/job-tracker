import Anthropic from "@anthropic-ai/sdk";
import * as cheerio from "cheerio";

import {
  jobExtractionJsonSchema,
  jobExtractionSchema,
  type JobExtraction,
} from "./schemas/job-extraction";

const MAX_BODY_BYTES = 500_000;
const MAX_TEXT_CHARS = 30_000;

export class ExtractionError extends Error {
  constructor(
    message: string,
    public readonly status: number = 500,
  ) {
    super(message);
    this.name = "ExtractionError";
  }
}

export async function fetchPageText(sourceUrl: string): Promise<{
  title: string;
  pageText: string;
}> {
  const res = await fetch(sourceUrl, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; JobTracker/1.0; +https://github.com/job-tracker)",
      Accept: "text/html,application/xhtml+xml",
    },
    signal: AbortSignal.timeout(15_000),
  });

  if (!res.ok) {
    throw new ExtractionError(
      `Failed to fetch page (${res.status})`,
      422,
    );
  }

  const buffer = await res.arrayBuffer();
  if (buffer.byteLength > MAX_BODY_BYTES) {
    throw new ExtractionError("Page too large to process", 422);
  }

  const html = new TextDecoder().decode(buffer);
  const $ = cheerio.load(html);

  $("script, style, noscript, svg").remove();

  const title =
    $("meta[property='og:title']").attr("content")?.trim() ||
    $("title").text().trim() ||
    "";

  const metaDesc =
    $("meta[name='description']").attr("content")?.trim() ||
    $("meta[property='og:description']").attr("content")?.trim() ||
    "";

  const bodyText = $("body").text().replace(/\s+/g, " ").trim();
  let pageText = [title, metaDesc, bodyText].filter(Boolean).join("\n\n");

  if (pageText.length < 100) {
    throw new ExtractionError(
      "Page had too little text — it may require JavaScript rendering",
      422,
    );
  }

  if (pageText.length > MAX_TEXT_CHARS) {
    pageText = pageText.slice(0, MAX_TEXT_CHARS);
  }

  return { title, pageText };
}

function parseStructuredContent(
  content: Anthropic.Messages.Message["content"],
): JobExtraction {
  for (const block of content) {
    if (block.type === "text") {
      const parsed = JSON.parse(block.text) as unknown;
      return jobExtractionSchema.parse(parsed);
    }
  }
  throw new ExtractionError("No structured output in Claude response", 502);
}

export async function extractJobFromUrl(
  sourceUrl: string,
): Promise<JobExtraction> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new ExtractionError("ANTHROPIC_API_KEY is not configured", 500);
  }

  const { title, pageText } = await fetchPageText(sourceUrl);
  const client = new Anthropic({ apiKey });

  const model = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-5";

  try {
    const response = await client.messages.create({
      model,
      max_tokens: 4096,
      messages: [
        {
          role: "user",
          content: `Extract job posting fields from this web page. Use only information present in the text. If a field is missing, use null.

Source URL: ${sourceUrl}
Page title: ${title}

Page text:
${pageText}`,
        },
      ],
      output_config: {
        format: {
          type: "json_schema",
          schema: jobExtractionJsonSchema,
        },
      },
    });

    if (response.stop_reason === "refusal") {
      throw new ExtractionError("Claude refused to extract this content", 422);
    }

    return parseStructuredContent(response.content);
  } catch (err) {
    if (err instanceof ExtractionError) throw err;
    if (err instanceof Anthropic.APIError) {
      if (err.status === 401 || err.status === 403) {
        throw new ExtractionError("Invalid Anthropic API key", 502);
      }
      if (err.status === 429) {
        throw new ExtractionError("Anthropic rate limit — try again shortly", 429);
      }
      throw new ExtractionError(`Anthropic API error: ${err.message}`, 502);
    }
    if (err instanceof SyntaxError) {
      throw new ExtractionError("Failed to parse Claude JSON response", 502);
    }
    throw err;
  }
}
