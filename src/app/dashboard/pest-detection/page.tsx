import { DashboardHeader } from "@/components/dashboard/header";
import { PestDetectionForm } from "./pest-detection-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Bug } from "lucide-react";

export default function PestDetectionPage() {
  return (
    <div className="flex flex-col h-full">
      <DashboardHeader title="Pest & Disease Detection" />
      <main className="flex-1 overflow-auto p-4 md:p-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bug className="text-primary" />
              Diagnose Plant Issues
            </CardTitle>
            <CardDescription>
              Upload a photo of an affected plant to get an instant diagnosis
              and a recommended action plan from our AI expert.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PestDetectionForm />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
