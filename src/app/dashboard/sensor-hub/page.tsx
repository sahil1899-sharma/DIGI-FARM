
import { DashboardHeader } from "@/components/dashboard/header";
import { SensorHubView } from "./sensor-hub-view";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RadioTower } from "lucide-react";

export default function SensorHubPage() {
  return (
    <div className="flex flex-col h-full">
      <DashboardHeader title="Sensor Hub" />
      <main className="flex-1 overflow-auto p-4 md:p-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RadioTower className="text-primary" />
              Your Farm's IoT Dashboard
            </CardTitle>
            <CardDescription>
              Monitor real-time data from your on-field sensors or manually input values to get instant recommendations.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SensorHubView />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
