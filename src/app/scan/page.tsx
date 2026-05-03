import { ScanPageContent } from "@/components/scan-page-content";

export const metadata = {
  title: "Scan",
};

export default function ScanPage({
  searchParams,
}: {
  searchParams: Promise<{ body?: string }>;
}) {
  return <ScanPageContent searchParams={searchParams} />;
}
