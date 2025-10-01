import { DashboardHeader } from "@/components/dashboard/header";
import { SustainabilityDashboardView } from "./sustainability-dashboard";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Recycle } from "lucide-react";

export default function SustainabilityDashboardPage() {
  return (
    <div className="flex flex-col h-full">
      <DashboardHeader title="Sustainability Dashboard" />
      <main className="flex-1 overflow-auto p-4 md:p-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Recycle className="text-primary" />
              Your Farm's Green Impact
            </CardTitle>
            <CardDescription>
              Track your resource savings and carbon footprint reduction. See how smart farming helps the environment.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SustainabilityDashboardView />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
