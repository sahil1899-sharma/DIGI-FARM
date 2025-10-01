import { DashboardHeader } from "@/components/dashboard/header";
import { CropRecommendationForm } from "./crop-recommendation-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Leaf } from "lucide-react";

export default function CropRecommendationPage() {
  return (
    <div className="flex flex-col h-full">
      <DashboardHeader title="Crop Recommendation" />
      <main className="flex-1 overflow-auto p-4 md:p-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Leaf className="text-primary" />
              Find Your Next Crop
            </CardTitle>
            <CardDescription>
              Enter your Soil Health Card (SHC) data and location to get
              AI-powered crop recommendations based on profit, risk, and
              resilience.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CropRecommendationForm />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
