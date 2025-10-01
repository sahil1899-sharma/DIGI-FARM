
import { DashboardHeader } from "@/components/dashboard/header";
import { AskExpertForm } from "./ask-expert-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { HelpCircle } from "lucide-react";

export default function AskExpertPage() {
  return (
    <div className="flex flex-col h-full">
      <DashboardHeader title="Ask an Expert" />
      <main className="flex-1 overflow-auto p-4 md:p-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HelpCircle className="text-primary" />
              Ask a Question
            </CardTitle>
            <CardDescription>
              Have a question about your crops, soil, or anything else? Record
              an audio message or upload a photo to get help from our experts.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AskExpertForm />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
