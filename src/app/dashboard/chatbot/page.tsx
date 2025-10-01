
import { DashboardHeader } from "@/components/dashboard/header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BotMessageSquare } from "lucide-react";
import { ChatUI } from "./chat-ui";

export default function ChatbotPage() {
  return (
    <div className="flex flex-col h-full">
      <DashboardHeader title="Chat with AI" />
      <main className="flex-1 overflow-auto p-4 md:p-6">
        <Card className="h-[calc(100%-2rem)]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BotMessageSquare className="text-primary" />
              Your Farming Assistant
            </CardTitle>
            <CardDescription>
              Ask me anything about farming. I can help with crop advice, pest
              control, and more, in your preferred language.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[calc(100%-8rem)]">
             <ChatUI />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
