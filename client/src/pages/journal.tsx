import { JournalWidget } from "@/components/journal-widget";
import { useQuery } from "@tanstack/react-query";
import { JournalEntry } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Book, Calendar, Heart } from "lucide-react";

export default function JournalPage() {
  const { data: entries = [] } = useQuery<JournalEntry[]>({
    queryKey: ['/api/journal-entries'],
  });

  const todaysEntries = entries.filter(entry => {
    const today = new Date().toDateString();
    return new Date(entry.createdAt).toDateString() === today;
  });

  const totalEntries = entries.length;
  const voiceEntries = entries.filter(entry => entry.isVoiceEntry).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Daily Journal</h1>
        <p className="text-lg text-muted-foreground">
          Reflect on your thoughts and track your mood with AI-powered prompts
        </p>
      </div>

      {/* Journal Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Entries</CardTitle>
            <Calendar className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{todaysEntries.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Entries</CardTitle>
            <Book className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{totalEntries}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Voice Entries</CardTitle>
            <Heart className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{voiceEntries}</div>
          </CardContent>
        </Card>
      </div>

      {/* Journal Widget */}
      <div className="max-w-2xl mx-auto">
        <JournalWidget />
      </div>

      {/* Recent Entries */}
      {entries.length > 0 && (
        <div className="mt-12">
          <h2 className="text-2xl font-bold mb-6">Recent Entries</h2>
          <div className="space-y-4">
            {entries.slice(0, 5).map((entry) => (
              <Card key={entry.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">
                      {new Date(entry.createdAt).toLocaleDateString()}
                    </span>
                    {entry.mood && (
                      <span className="text-2xl">{entry.mood}</span>
                    )}
                  </div>
                  <p className="text-foreground">{entry.content}</p>
                  {entry.isVoiceEntry && (
                    <div className="mt-2">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        Voice Entry
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}