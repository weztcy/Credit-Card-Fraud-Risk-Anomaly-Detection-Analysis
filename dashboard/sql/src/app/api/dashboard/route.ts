import { NextRequest, NextResponse } from "next/server";
import { getDashboardPayload } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const payload = await getDashboardPayload({
      day: (sp.get("day") as "all" | "1" | "2") ?? "all",
      amountTier: sp.get("amountTier") ?? "all",
      riskTier: sp.get("riskTier") ?? "all",
      classFilter: (sp.get("classFilter") as "all" | "1" | "0") ?? "all",
      limit: sp.get("limit") ? Number(sp.get("limit")) : 12,
    });
    return NextResponse.json(payload);
  } catch (error) {
    console.error("Dashboard data error:", error);
    return NextResponse.json(
      { error: "Gagal memuat data ringkasan transaksi." },
      { status: 500 }
    );
  }
}
