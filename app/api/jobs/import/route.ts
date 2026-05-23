import { NextRequest, NextResponse } from "next/server";

import { handleRouteError, jsonError } from "@/lib/api-utils";
import { getDb } from "@/lib/db";
import { jobs } from "@/lib/db/schema";
import { extractJobFromUrl } from "@/lib/extract-job";
import { jobFromRow } from "@/lib/types";

export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { url?: string };
    const url = body.url?.trim();

    if (!url) {
      return jsonError("url is required", 400);
    }

    try {
      new URL(url);
    } catch {
      return jsonError("Invalid URL", 400);
    }

    const extracted = await extractJobFromUrl(url);
    const db = getDb();

    const [row] = await db
      .insert(jobs)
      .values({
        sourceUrl: url,
        company: extracted.company,
        title: extracted.title,
        description: extracted.description,
        payRange: extracted.payRange,
        level: extracted.level,
        location: extracted.location,
        stage: "saved",
        extractedJson: extracted,
      })
      .returning();

    return NextResponse.json({ job: jobFromRow(row) }, { status: 201 });
  } catch (err) {
    return handleRouteError(err);
  }
}
