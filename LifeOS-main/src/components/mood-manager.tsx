
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Lightbulb, Sparkles } from "lucide-react";
import { Skeleton } from "./ui/skeleton";

type MoodManagerProps = {
  onMoodSelect: (mood: string) => void;
  recommendations: string[];
  isLoading: boolean;
};

const moods = [
  { name: 'Happy', emoji: '😊' },
  { name: 'Calm', emoji: '😌' },
  { name: 'Stressed', emoji: '😩' },
  { name: 'Sad', emoji: '😢' },
  { name: 'Energized', emoji: '⚡️' },
  { name: 'Focused', emoji: '🎯' },
];

export function MoodManager({ onMoodSelect, recommendations, isLoading }: MoodManagerProps) {
  return (
    <Card className="shadow-lg transition-shadow hover:shadow-xl border border-border/20 bg-card/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
          <Lightbulb className="w-6 h-6 text-primary" />
          Mood & Suggestions
        </CardTitle>
        <CardDescription>How are you feeling? Get personalized suggestions.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-2 mb-6">
          {moods.map((mood) => (
            <Button
              key={mood.name}
              variant="outline"
              className="flex-col h-20 transition-all hover:bg-accent/50 hover:border-accent"
              onClick={() => onMoodSelect(mood.name)}
              aria-label={`Select mood: ${mood.name}`}
            >
              <span className="text-3xl mb-1">{mood.emoji}</span>
              <span className="text-xs">{mood.name}</span>
            </Button>
          ))}
        </div>
        
        <div>
          <h4 className="font-semibold mb-3 flex items-center gap-2 text-muted-foreground">
            <Sparkles className="w-5 h-5 text-primary" />
            AI Suggestions
          </h4>
          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-5/6" />
              <Skeleton className="h-5 w-3/4" />
            </div>
          ) : recommendations.length > 0 ? (
            <ul className="space-y-3 text-sm text-foreground">
              {recommendations.map((rec, index) => (
                <li key={index} className="transition-all duration-300 animate-in fade-in-0 slide-in-from-top-2 flex items-start gap-3">
                  <div className="w-2 h-2 bg-accent rounded-full mt-1.5 flex-shrink-0"/>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4 bg-secondary/70 rounded-lg">Select a mood to get suggestions.</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
