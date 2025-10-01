
import { DashboardHeader } from "@/components/dashboard/header";
import { AgriStackInsightsView } from "./agristack-insights-view";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BookOpenCheck } from "lucide-react";

export default function AgriStackInsightsPage() {
  return (
    <div className="flex flex-col h-full">
      <DashboardHeader title="AgriStack Insights" />
      <main className="flex-1 overflow-auto p-4 md:p-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpenCheck className="text-primary" />
              National AgriStack & Research Data
            </CardTitle>
            <CardDescription>
              Access the latest best practices, government advisories, and satellite data insights from national agricultural research platforms.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AgriStackInsightsView />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
