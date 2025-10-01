
import { DashboardHeader } from "@/components/dashboard/header";
import { CropCalendarView } from "./crop-calendar-view";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CalendarDays } from "lucide-react";

export default function CropCalendarPage() {
  return (
    <div className="flex flex-col h-full">
      <DashboardHeader title="Crop Calendar" />
      <main className="flex-1 overflow-auto p-4 md:p-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="text-primary" />
              Your Crop Care Calendar
            </CardTitle>
            <CardDescription>
              Add your planted crops to generate a personalized care schedule with reminders for fertilization, irrigation, and pest control.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CropCalendarView />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

