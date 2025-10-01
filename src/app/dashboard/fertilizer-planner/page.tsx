import { DashboardHeader } from "@/components/dashboard/header";
import { FertilizerPlannerForm } from "./fertilizer-planner-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FlaskConical } from "lucide-react";

export default function FertilizerPlannerPage() {
  return (
    <div className="flex flex-col h-full">
      <DashboardHeader title="Fertilizer Planner" />
      <main className="flex-1 overflow-auto p-4 md:p-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FlaskConical className="text-primary" />
              Custom Fertilizer Plan
            </CardTitle>
            <CardDescription>
              Generate a crop-specific, soil-test-calibrated fertilizer
              schedule with cost estimates.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FertilizerPlannerForm />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
