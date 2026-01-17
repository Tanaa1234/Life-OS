
import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Dumbbell, Briefcase, HeartHandshake, ShowerHead, HelpCircle, Target } from "lucide-react";
import type { Task } from '@/lib/types';

type ProgressDashboardProps = {
  tasks: Task[];
};

const categories = {
  exercise: { icon: Dumbbell, color: "bg-green-500", name: "Exercise" },
  work: { icon: Briefcase, color: "bg-blue-500", name: "Work" },
  family: { icon: HeartHandshake, color: "bg-rose-500", name: "Family" },
  hygiene: { icon: ShowerHead, color: "bg-sky-500", name: "Hygiene" },
  other: { icon: HelpCircle, color: "bg-gray-500", name: "Other" },
};

export function ProgressDashboard({ tasks }: ProgressDashboardProps) {
  const progressData = useMemo(() => {
    const categorizedTasks: Record<string, { total: number; completed: number }> = {
      exercise: { total: 0, completed: 0 },
      work: { total: 0, completed: 0 },
      family: { total: 0, completed: 0 },
      hygiene: { total: 0, completed: 0 },
      other: { total: 0, completed: 0 },
    };

    tasks.forEach(task => {
        const category = task.category || 'other';
        if (categorizedTasks[category]) {
            categorizedTasks[category].total++;
            if (task.completed) {
            categorizedTasks[category].completed++;
            }
        }
    });

    return Object.entries(categorizedTasks).map(([key, value]) => {
      const categoryInfo = categories[key as keyof typeof categories];
      const { icon: Icon, color, name } = categoryInfo || categories.other;
      const percentage = value.total > 0 ? (value.completed / value.total) * 100 : 0;
      return {
        name: name,
        Icon,
        color,
        percentage,
        stats: `${value.completed}/${value.total}`,
        total: value.total,
      };
    });
  }, [tasks]);
  
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const overallProgress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  return (
    <Card className="shadow-lg transition-shadow hover:shadow-xl border border-border/20 bg-card/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
            <Target className="w-6 h-6 text-primary"/>
            Holistic Progress
        </CardTitle>
        <CardDescription>Your progress across key life areas.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-base font-semibold">Overall Progress</span>
              <span className="text-sm font-medium text-muted-foreground">{completedTasks} of {totalTasks} done</span>
            </div>
            <Progress value={overallProgress} className="h-3" />
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-4">
            {progressData.map((item) => (
              item.total > 0 &&
              <div key={item.name} className="transition-all duration-300 animate-in fade-in-0 slide-in-from-top-2">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium flex items-center gap-2">
                    <item.Icon className="w-4 h-4 text-muted-foreground" />
                    {item.name}
                  </span>
                  <span className="text-xs font-mono text-muted-foreground">{item.stats}</span>
                </div>
                <Progress value={item.percentage} indicatorClassName={item.color} className="h-2" />
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
