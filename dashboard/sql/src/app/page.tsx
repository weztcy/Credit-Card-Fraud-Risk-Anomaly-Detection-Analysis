import { getDashboardPayload } from "@/lib/db";
import { DashboardClient, DashboardData } from "@/components/DashboardClient";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ layout?: string }>;
}) {
  const sp = await searchParams;
  const landscapeMode = sp.layout === "landscape";
  const initialData = (await getDashboardPayload({
    limit: landscapeMode ? 6 : 10,
  })) as unknown as DashboardData;

  return <DashboardClient initialData={initialData} landscapeMode={landscapeMode} />;
}
