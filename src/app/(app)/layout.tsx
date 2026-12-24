import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { requireResident } from "@/lib/auth";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const resident = await requireResident();

  return (
    <>
      <SiteHeader resident={resident} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </>
  );
}
