import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

import {
  handleRouteError,
  isValidStage,
  jsonError,
  parseUuid,
} from "@/lib/api-utils";
import { getDb } from "@/lib/db";
import { jobs } from "@/lib/db/schema";
import { jobFromRow, type Stage } from "@/lib/types";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    if (!parseUuid(id)) {
      return jsonError("Invalid job id", 400);
    }

    const db = getDb();
    const [row] = await db.select().from(jobs).where(eq(jobs.id, id)).limit(1);

    if (!row) {
      return jsonError("Job not found", 404);
    }

    return NextResponse.json({ job: jobFromRow(row) });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    if (!parseUuid(id)) {
      return jsonError("Invalid job id", 400);
    }

    const body = (await request.json()) as {
      stage?: string;
      notes?: string;
      company?: string;
      title?: string;
      description?: string | null;
      payRange?: string | null;
      level?: string | null;
      location?: string | null;
    };

    const updates: Partial<{
      stage: Stage;
      notes: string;
      company: string;
      title: string;
      description: string | null;
      payRange: string | null;
      level: string | null;
      location: string | null;
      updatedAt: Date;
    }> = {
      updatedAt: new Date(),
    };

    if (body.stage !== undefined) {
      if (!isValidStage(body.stage)) {
        return jsonError("Invalid stage", 400);
      }
      updates.stage = body.stage;
    }
    if (body.notes !== undefined) updates.notes = body.notes;
    if (body.company !== undefined) updates.company = body.company;
    if (body.title !== undefined) updates.title = body.title;
    if (body.description !== undefined) updates.description = body.description;
    if (body.payRange !== undefined) updates.payRange = body.payRange;
    if (body.level !== undefined) updates.level = body.level;
    if (body.location !== undefined) updates.location = body.location;

    if (Object.keys(updates).length === 1) {
      return jsonError("No valid fields to update", 400);
    }

    const db = getDb();
    const [row] = await db
      .update(jobs)
      .set(updates)
      .where(eq(jobs.id, id))
      .returning();

    if (!row) {
      return jsonError("Job not found", 404);
    }

    return NextResponse.json({ job: jobFromRow(row) });
  } catch (err) {
    return handleRouteError(err);
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    if (!parseUuid(id)) {
      return jsonError("Invalid job id", 400);
    }

    const db = getDb();
    const [row] = await db
      .delete(jobs)
      .where(eq(jobs.id, id))
      .returning({ id: jobs.id });

    if (!row) {
      return jsonError("Job not found", 404);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
