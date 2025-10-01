import { DashboardHeader } from "@/components/dashboard/header";
import { FeedbackForm } from "./feedback-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Star } from "lucide-react";

export default function FeedbackPage() {
  return (
    <div className="flex flex-col h-full">
      <DashboardHeader title="Submit Feedback" />
      <main className="flex-1 overflow-auto p-4 md:p-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="text-primary" />
              Share Your Thoughts
            </CardTitle>
            <CardDescription>
              We value your feedback! Let us know how we can improve DIGI FARM.
              Your feedback and usage data help us build a better app for you.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FeedbackForm />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
