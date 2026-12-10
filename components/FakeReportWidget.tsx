import Link from "next/link";
import { Flag } from "lucide-react";

interface FakeReportWidgetProps {
  internshipId: string;
}

export function FakeReportWidget({ internshipId }: FakeReportWidgetProps) {
  return (
    <Link
      href={`/report?internship_id=${internshipId}`}
      className="inline-flex max-md:min-h-11 items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
    >
      <Flag className="h-4 w-4" /> Report this listing
    </Link>
  );
}

export default FakeReportWidget;
