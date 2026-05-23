import { NextRequest, NextResponse } from "next/server";

import { handleRouteError, isValidStage, jsonError } from "@/lib/api-utils";
import { listJobs } from "@/lib/jobs";
import type { Stage } from "@/lib/types";

export async function GET(request: NextRequest) {
  try {
    const stage = request.nextUrl.searchParams.get("stage");

    if (stage && !isValidStage(stage)) {
      return jsonError("Invalid stage filter", 400);
    }

    const jobList = await listJobs(stage ? (stage as Stage) : undefined);
    return NextResponse.json({ jobs: jobList });
  } catch (err) {
    return handleRouteError(err);
  }
}
