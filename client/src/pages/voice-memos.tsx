import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Mic, Calendar, Search, Filter, Trash2, CheckCircle, Lightbulb, FileText } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";

interface VoiceMemo {
  id: number;
  audioPath: string;
  transcription: string;
  category: string;
  confidence: number;
  suggestions: Array<{ action: string; description: string }>;
  createdAt: string;
  processed: boolean;
}

export default function VoiceMemosPage() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  
  const { data: voiceMemos = [], isLoading } = useQuery<VoiceMemo[]>({
    queryKey: ['/api/voice-memos']
  });

  const deleteMemoMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/voice-memos/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete voice memo');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/voice-memos'] });
    }
  });

  const implementSuggestionMutation = useMutation({
    mutationFn: async ({ suggestion, memoId }: { suggestion: any; memoId: number }) => {
      // This would implement the suggestion (create task, add idea, etc.)
      console.log('Implementing suggestion:', suggestion, 'for memo:', memoId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/voice-memos'] });
    }
  });

  // Filter and search voice memos
  const filteredMemos = voiceMemos.filter((memo) => {
    const transcription = memo.transcription || '';
    const category = memo.category || '';
    const matchesSearch = transcription.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "all" || category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'task': return <CheckCircle className="w-4 h-4" />;
      case 'idea': return <Lightbulb className="w-4 h-4" />;
      case 'update': return <FileText className="w-4 h-4" />;
      default: return <Mic className="w-4 h-4" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'task': return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-300';
      case 'idea': return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300';
      case 'update': return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-300';
      default: return 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-900/20 dark:text-gray-300';
    }
  };

  if (isLoading) {
    return (
      <main className="min-h-screen w-full">
        <div className="max-w-7xl mx-auto container-responsive py-4 sm:py-6 lg:py-8">
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-muted animate-pulse rounded-lg p-6 h-32" />
            ))}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen w-full">
      <div className="max-w-7xl mx-auto container-responsive py-4 sm:py-6 lg:py-8">
        {/* Header */}
        <div className="mb-6 lg:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">Voice Memo History</h1>
          <p className="text-muted-foreground">Review all your recorded thoughts, ideas, and tasks</p>
        </div>

        {/* Search and Filter Controls */}
        <Card className="mb-6">
          <CardContent className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search transcriptions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="task">Tasks</SelectItem>
                  <SelectItem value="idea">Ideas</SelectItem>
                  <SelectItem value="update">Updates</SelectItem>
                  <SelectItem value="thought">Thoughts</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Voice Memos List */}
        <div className="space-y-4">
          {filteredMemos.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Mic className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Voice Memos Found</h3>
                <p className="text-muted-foreground">
                  {searchTerm || categoryFilter !== "all" 
                    ? "Try adjusting your search or filter criteria"
                    : "Start recording voice memos to see them here"}
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredMemos.map((memo) => (
              <Card key={memo.id} className="transition-all hover:shadow-md">
                <CardHeader>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg border ${getCategoryColor(memo.category)}`}>
                        {getCategoryIcon(memo.category)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="outline" className={getCategoryColor(memo.category)}>
                            {memo.category}
                          </Badge>
                          {memo.confidence && (
                            <Badge variant="secondary">
                              {Math.round(memo.confidence * 100)}% confidence
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          <Calendar className="w-3 h-3 inline mr-1" />
                          {format(new Date(memo.createdAt), 'MMM dd, yyyy at h:mm a')}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteMemoMutation.mutate(memo.id)}
                      disabled={deleteMemoMutation.isPending}
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Transcription */}
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-muted-foreground mb-2">Transcription:</h4>
                    <p className="text-foreground bg-muted/50 p-3 rounded-lg text-wrap">
                      {memo.transcription || 'No transcription available'}
                    </p>
                  </div>

                  {/* AI Suggestions */}
                  {memo.suggestions && memo.suggestions.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground mb-3">AI Recommendations:</h4>
                      <div className="space-y-2">
                        {memo.suggestions.map((suggestion, index) => (
                          <div key={index} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-primary/5 rounded-lg border border-primary/20">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-primary">
                                {suggestion.action.replace('_', ' ').toUpperCase()}
                              </p>
                              <p className="text-xs text-muted-foreground text-wrap">
                                {suggestion.description}
                              </p>
                            </div>
                            <Button
                              size="sm"
                              onClick={() => implementSuggestionMutation.mutate({ 
                                suggestion, 
                                memoId: memo.id 
                              })}
                              disabled={implementSuggestionMutation.isPending}
                              className="flex-shrink-0"
                            >
                              Implement
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Stats */}
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary">{voiceMemos.length}</div>
              <div className="text-xs text-muted-foreground">Total Memos</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-emerald-600">
                {voiceMemos.filter((m) => m.category === 'task').length}
              </div>
              <div className="text-xs text-muted-foreground">Tasks</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">
                {voiceMemos.filter((m) => m.category === 'idea').length}
              </div>
              <div className="text-xs text-muted-foreground">Ideas</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-amber-600">
                {voiceMemos.filter((m) => m.category === 'update').length}
              </div>
              <div className="text-xs text-muted-foreground">Updates</div>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}