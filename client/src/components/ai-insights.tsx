import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Info, AlertCircle, Sparkles, X, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { apiRequest } from '@/lib/queryClient';
import { AiInsight } from '@shared/schema';
import { useToast } from '@/hooks/use-toast';

/**
 * AI-powered insights and suggestions widget
 */
export function AiInsights() {
  const [generatingInsights, setGeneratingInsights] = useState(false);
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Fetch AI insights
  const { data: insights = [], isLoading } = useQuery<AiInsight[]>({
    queryKey: ['/api/ai-insights'],
  });

  // Generate new insights mutation
  const generateInsightsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/ai-insights/generate');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/ai-insights'] });
      toast({
        title: "New insights generated",
        description: "AI has analyzed your recent activity patterns.",
      });
      setGeneratingInsights(false);
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Failed to generate insights",
        description: error.message,
      });
      setGeneratingInsights(false);
    },
  });

  // Update insight mutation (for dismissing or acting on insights)
  const updateInsightMutation = useMutation({
    mutationFn: async (data: { id: number; updates: Partial<AiInsight> }) => {
      const response = await apiRequest('PATCH', `/api/ai-insights/${data.id}`, data.updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/ai-insights'] });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Failed to update insight",
        description: error.message,
      });
    },
  });

  const handleGenerateInsights = () => {
    setGeneratingInsights(true);
    generateInsightsMutation.mutate();
  };

  const handleDismissInsight = (insightId: number) => {
    updateInsightMutation.mutate({
      id: insightId,
      updates: { dismissed: true },
    });
  };

  const handleAcceptSuggestion = (insight: AiInsight) => {
    // Handle different action types
    switch (insight.actionType) {
      case 'create_task':
        toast({
          title: "Creating task",
          description: "This would create a new task based on the suggestion.",
        });
        break;
      case 'reschedule':
        toast({
          title: "Rescheduling task",
          description: "This would reschedule the mentioned task.",
        });
        break;
      case 'archive':
        toast({
          title: "Archiving task",
          description: "This would archive the inactive task.",
        });
        break;
      default:
        toast({
          title: "Action taken",
          description: "The suggested action has been processed.",
        });
    }

    // Mark insight as dismissed after action
    handleDismissInsight(insight.id);
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'pattern':
        return <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400" />;
      case 'suggestion':
        return <Info className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
      case 'alert':
        return <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />;
      default:
        return <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400" />;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'pattern':
        return 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-700';
      case 'suggestion':
        return 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-700';
      case 'alert':
        return 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-700';
      default:
        return 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-700';
    }
  };

  const getPriorityBadgeColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-200';
      case 'medium':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-900/20 dark:text-amber-200';
      case 'low':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-200';
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CardTitle>AI Insights</CardTitle>
            <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
              Smart
            </Badge>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleGenerateInsights}
            disabled={generatingInsights || generateInsightsMutation.isPending}
          >
            {generatingInsights ? (
              <>
                <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Refresh
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-muted animate-pulse rounded-lg p-4 h-20" />
            ))}
          </div>
        ) : insights.length === 0 ? (
          <div className="text-center py-8">
            <Sparkles className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-4">
              No insights available yet. Generate insights based on your recent activity.
            </p>
            <Button
              onClick={handleGenerateInsights}
              disabled={generatingInsights}
              size="sm"
            >
              Generate Insights
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {insights.map((insight) => (
              <div
                key={insight.id}
                className={`rounded-lg p-3 sm:p-4 border ${getInsightColor(insight.type)}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start space-x-2 sm:space-x-3 flex-1 min-w-0">
                    {getInsightIcon(insight.type)}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 mb-2">
                        <h4 className="text-sm font-medium text-wrap flex-1">{insight.title}</h4>
                        <Badge className={`${getPriorityBadgeColor(insight.priority ?? 'medium')} text-xs flex-shrink-0`}>
                          {insight.priority ?? 'medium'}
                        </Badge>
                      </div>
                      <p className="text-xs sm:text-sm text-muted-foreground mb-3 text-wrap">
                        {insight.description}
                      </p>
                      
                      {insight.actionType && (
                        <div className="flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleAcceptSuggestion(insight)}
                            className="h-7 px-2 sm:px-3 text-xs"
                          >
                            <Check className="w-3 h-3 mr-1" />
                            <span className="text-wrap">
                              {insight.actionType === 'create_task' && 'Create Task'}
                              {insight.actionType === 'reschedule' && 'Reschedule'}
                              {insight.actionType === 'archive' && 'Archive'}
                              {!['create_task', 'reschedule', 'archive'].includes(insight.actionType) && 'Accept'}
                            </span>
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    className="p-1 h-6 w-6 flex-shrink-0"
                    onClick={() => handleDismissInsight(insight.id)}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
