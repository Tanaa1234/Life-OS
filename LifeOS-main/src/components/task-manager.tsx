
import { useState } from "react";
import { v4 as uuidv4 } from 'uuid';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Mic, Plus, CalendarPlus, Volume2, ListTodo, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSpeechRecognition } from "@/hooks/use-speech-recognition";
import { useSpeechSynthesis } from "@/hooks/use-speech-synthesis";
import { scheduleTask } from "@/ai/flows/task-scheduling";
import { updateTasksFromSpeech } from "@/ai/flows/update-tasks-from-speech";
import { categorizeTask } from "@/ai/flows/categorize-task";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "./ui/skeleton";
import type { Task } from "@/lib/types";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

type TaskManagerProps = {
  tasks: Task[];
  setTasks: (tasks: Task[]) => void;
  isLoading: boolean;
};

export function TaskManager({ tasks, setTasks, isLoading }: TaskManagerProps) {
  const [inputValue, setInputValue] = useState("");
  const { toast } = useToast();
  const { speak, isSpeaking } = useSpeechSynthesis();
  
  const [isScheduling, setIsScheduling] = useState(false);
  const [isDailyUpdating, setIsDailyUpdating] = useState(false);


  const onRecognitionResult = (transcript: string) => {
    // Stop listening immediately to prevent further actions
    stopListening();

    if (isScheduling) {
      handleScheduleTask(transcript);
    } else if (isDailyUpdating) {
      handleDailyUpdate(transcript);
    } else {
      handleAddTask(transcript);
    }
  };

  const { isListening, startListening, stopListening } = useSpeechRecognition({ onResult: onRecognitionResult });

  const handleAddTask = async (text?: string) => {
    const taskText = text || inputValue;
    if (!taskText.trim()) return;
    const { category } = await categorizeTask({ taskText });
    const newTasks = [...tasks, { id: uuidv4(), text: taskText, completed: false, category: category || 'other' }];
    setTasks(newTasks);
    setInputValue("");
  };
  
  const handleToggleTask = (id: string) => {
    const newTasks = tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
    setTasks(newTasks);
  };
  
  const handleVoiceAddTask = () => {
    setIsScheduling(false);
    setIsDailyUpdating(false);
    if(isListening) {
      stopListening();
    } else {
      toast({ title: "Listening to add a new task..."});
      startListening();
    }
  };

  const handleVoiceScheduleTask = () => {
    setIsScheduling(true);
    setIsDailyUpdating(false);
    if(isListening) {
      stopListening();
    } else {
      toast({ title: "Listening for the task to schedule..."});
      startListening();
    }
  };
  
  const handleVoiceDailyUpdate = () => {
    setIsDailyUpdating(true);
    setIsScheduling(false);
    if(isListening) {
      stopListening();
    } else {
      toast({ title: "Listening for your daily update..."});
      startListening();
    }
  }
  
  const handleDailyUpdate = async (summary: string) => {
    toast({ title: "Processing your daily update..." });
    try {
      const result = await updateTasksFromSpeech({ summary, tasks });
      if (result.completedTaskIds && result.completedTaskIds.length > 0) {
        const newTasks = tasks.map(task => 
          result.completedTaskIds.includes(task.id) ? { ...task, completed: true } : task
        );
        setTasks(newTasks);
        toast({ title: "Tasks Updated!", description: `Marked ${result.completedTaskIds.length} tasks as complete.` });
      } else {
        toast({ title: "No new tasks completed.", description: "Your summary didn't seem to match any incomplete tasks." });
      }
    } catch(error) {
       toast({ title: "Error", description: "An error occurred while updating tasks.", variant: "destructive" });
      console.error(error);
    }
    setIsDailyUpdating(false);
  }

  const handleScheduleTask = async (taskText: string) => {
    toast({ title: "Scheduling task...", description: `"${taskText}"` });
    try {
      const result = await scheduleTask({ task: taskText });
      if (result.scheduled) {
        toast({ title: "Task Scheduled!", description: result.calendarIntegration });
      } else {
        toast({ title: "Scheduling Failed", description: "Could not schedule the task.", variant: "destructive" });
      }
    } catch(error) {
      toast({ title: "Error", description: "An error occurred while scheduling.", variant: "destructive" });
      console.error(error);
    }
    setIsScheduling(false);
  }

  return (
    <Card className="h-full flex flex-col shadow-lg transition-shadow hover:shadow-xl border border-border/20 bg-card/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
          <ListTodo className="w-6 h-6 text-primary"/>
          Dynamic Task List
        </CardTitle>
        <CardDescription>Your AI-powered daily tasks. Add, complete, and schedule with your voice.</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-4 overflow-hidden">
        <div className="flex gap-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
            placeholder="Add a new task..."
            className="text-base flex-1"
          />
          <Button onClick={() => handleAddTask()} aria-label="Add Task">
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline ml-2">Add</span>
          </Button>
        </div>

        <div className="border-t border-border/20 pt-4">
            <h4 className="text-sm font-semibold text-muted-foreground mb-2">AI Actions</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <Button onClick={handleVoiceAddTask} variant={isListening && !isScheduling && !isDailyUpdating ? "destructive" : "outline"} aria-label="Add task with voice">
                  <Mic className={cn("w-4 h-4", isListening && !isScheduling && !isDailyUpdating && "animate-pulse")} />
                  <span>Add with Voice</span>
                </Button>
                 <Button onClick={handleVoiceScheduleTask} variant={isListening && isScheduling ? "destructive" : "outline"} aria-label="Schedule task with voice">
                  <CalendarPlus className={cn("w-4 h-4", isListening && isScheduling && "animate-pulse")} />
                  <span>Schedule Task</span>
                </Button>
                <Button onClick={handleVoiceDailyUpdate} variant={isListening && isDailyUpdating ? "destructive" : "outline"} aria-label="Update tasks from daily summary">
                  <Sparkles className={cn("w-4 h-4", isListening && isDailyUpdating && "animate-pulse")} />
                  <span>Daily Update</span>
                </Button>
            </div>
        </div>

        <ScrollArea className="flex-1 pr-4 -mr-4 mt-2">
          {isLoading ? (
            <div className="space-y-3 mt-2">
              <Skeleton className="h-12 w-full rounded-lg" />
              <Skeleton className="h-12 w-full rounded-lg" />
              <Skeleton className="h-12 w-full rounded-lg" />
              <Skeleton className="h-12 w-full rounded-lg" />
            </div>
          ) : tasks.length > 0 ? (
            <ul className="space-y-2 mt-2">
              {tasks.map(task => (
                <li key={task.id} className="flex items-center gap-3 p-3 rounded-lg bg-card/60 hover:bg-muted/50 transition-all duration-300 animate-in fade-in-0 slide-in-from-top-2">
                  <Checkbox
                    id={`task-${task.id}`}
                    checked={task.completed}
                    onCheckedChange={() => handleToggleTask(task.id)}
                    aria-labelledby={`task-label-${task.id}`}
                    className="w-5 h-5"
                  />
                  <label id={`task-label-${task.id}`} className={cn("flex-1 text-sm", task.completed && "line-through text-muted-foreground")}>
                    {task.text}
                  </label>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button size="icon" variant="ghost" onClick={() => speak({text: task.text})} disabled={isSpeaking} aria-label="Read task aloud">
                          <Volume2 className="w-4 h-4 text-muted-foreground" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Read task aloud</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-center py-10 text-muted-foreground">
              <p>Your AI-generated tasks will appear here.</p>
              <p className="text-sm">Create a profile to get started.</p>
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
