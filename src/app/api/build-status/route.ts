import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { getVerifiedUserId, isSupabaseConfigured } from "@/lib/credits-guard";

export const runtime = "nodejs";

const GITHUB_OWNER = process.env.GITHUB_OWNER ?? "natiBirhauz";
const GITHUB_REPO = process.env.GITHUB_REPO ?? "VibeApp";
const GITHUB_PAT = process.env.GITHUB_PAT ?? "";

export async function GET(req: NextRequest) {
  const userId = await getVerifiedUserId();
  if (!userId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const buildId = searchParams.get("buildId");
  const projectId = searchParams.get("projectId");

  if (!buildId || !/^\d+$/.test(buildId)) {
    return NextResponse.json({ error: "valid numeric buildId required" }, { status: 400 });
  }

  if (!GITHUB_PAT) {
    return NextResponse.json({ status: "unknown" });
  }

  const runRes = await fetch(
    `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/actions/runs/${buildId}`,
    {
      headers: {
        Authorization: `Bearer ${GITHUB_PAT}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      cache: "no-store",
    }
  );

  if (!runRes.ok) {
    return NextResponse.json({ status: "unknown" });
  }

  const run = await runRes.json();
  const status: "queued" | "in_progress" | "completed" | "failed" =
    run.status === "completed"
      ? run.conclusion === "success"
        ? "completed"
        : "failed"
      : run.status === "in_progress"
      ? "in_progress"
      : "queued";

  let apkUrl: string | null = null;

  if (status === "completed" && projectId && isSupabaseConfigured()) {
    const supabase = createServiceClient();
    const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/apks/${projectId}.apk`;
    apkUrl = url;

    await supabase
      .from("projects")
      .update({ status: "ready", apk_url: url })
      .eq("id", projectId);
  }

  return NextResponse.json({ status, apkUrl });
}
