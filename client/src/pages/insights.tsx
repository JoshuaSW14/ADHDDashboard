import { AiInsights } from "@/components/ai-insights";
import { WeeklyReflection } from "@/components/weekly-reflection";
import { useQuery } from "@tanstack/react-query";
import { AiInsight } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, TrendingUp, Target } from "lucide-react";

export default function InsightsPage() {
  const { data: insights = [] } = useQuery<AiInsight[]>({
    queryKey: ['/api/ai-insights'],
  });

  const totalInsights = insights.length;
  const actionableInsights = insights.filter(insight => insight.actionType).length;
  const highPriorityInsights = insights.filter(insight => insight.priority === 'high').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">AI Insights</h1>
        <p className="text-lg text-muted-foreground">
          Discover patterns in your productivity and get personalized recommendations
        </p>
      </div>

      {/* Insights Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Insights</CardTitle>
            <Brain className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{totalInsights}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Actionable Items</CardTitle>
            <Target className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{actionableInsights}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High Priority</CardTitle>
            <TrendingUp className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{highPriorityInsights}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* AI Insights */}
        <div>
          <AiInsights />
        </div>

        {/* Weekly Reflection */}
        <div>
          <WeeklyReflection />
        </div>
      </div>
    </div>
  );
}