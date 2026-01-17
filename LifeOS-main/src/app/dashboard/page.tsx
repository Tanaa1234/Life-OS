
"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { v4 as uuidv4 } from "uuid";
import { Bot } from "lucide-react";

import { useAuth, AuthProvider } from "@/components/auth-provider";
import { generateDailyTaskList } from "@/ai/flows/dynamic-task-list";
import { getMoodBasedRecommendations } from "@/ai/flows/mood-based-recommendations";
import { categorizeTask } from "@/ai/flows/categorize-task";
import { DashboardHeader } from "@/components/dashboard-header";
import { TaskManager } from "@/components/task-manager";
import { ProgressDashboard } from "@/components/progress-dashboard";
import { MoodManager } from "@/components/mood-manager";
import { ProfileCreationDialog } from "@/components/profile-creation-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Profile, Task } from "@/lib/types";
import { saveUserData, ensureUserData } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";

function DashboardContent() {
  const { user, loading: authLoading, signOut } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  
  const [profile, setProfile] = useState<Profile | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [isProfileDialogOpen, setProfileDialogOpen] = useState(false);
  const [isSynced, setIsSynced] = useState(true);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isTasksLoading, setIsTasksLoading] = useState(false);
  const [isSuggestionsLoading, setIsSuggestionsLoading] = useState(false);
  
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    const fetchUserData = async () => {
      if (user) {
        setIsLoading(true);
        try {
          const data = await ensureUserData(user.id);
          if (data.profile) {
            setProfile(data.profile);
            setTasks(data.tasks || []);
          } else {
            setProfileDialogOpen(true);
          }
          setIsSynced(true); // Assume synced on initial load
        } catch (error) {
          console.error("Error fetching user data:", error);
          setIsSynced(false);
          toast({
            title: "Error",
            description: "Could not load your data. Please try again later.",
            variant: "destructive",
          });
        } finally {
          setIsLoading(false);
        }
      }
    };
    fetchUserData();
  }, [user, toast]);

  const handleProfileCreated = async (newProfile: Profile) => {
    if (!user) return;

    setProfileDialogOpen(false);
    setIsTasksLoading(true);
    toast({ title: "Generating your personalized task list..." });

    try {
      const taskListResult = await generateDailyTaskList(newProfile);
      
      const categorizedTasks = await Promise.all(
        taskListResult.taskList.map(async (taskText) => {
          const { category } = await categorizeTask({ taskText });
          return {
            id: uuidv4(),
            text: taskText,
            completed: false,
            category: category || 'other',
          };
        })
      );
      
      const syncStatus = await saveUserData(user.id, { profile: newProfile, tasks: categorizedTasks });
      setIsSynced(syncStatus);
      
      setProfile(newProfile);
      setTasks(categorizedTasks);
      
      toast({ title: "Profile and tasks saved successfully!" });
    } catch (error) {
       console.error("Error during profile creation and task generation:", error);
       setIsSynced(false);
       toast({
        title: "Error",
        description: "Could not create your profile and tasks. Please try again.",
        variant: "destructive"
      });
    } finally {
        setIsTasksLoading(false);
    }
  };
  
  const handleUpdateTasks = async (newTasks: Task[]) => {
    if(user && profile) {
      setTasks(newTasks);
      const syncStatus = await saveUserData(user.id, { profile, tasks: newTasks });
      setIsSynced(syncStatus);
    }
  };
  
  const handleMoodSelect = (mood: string) => {
    if (isSuggestionsLoading) return;
    const activityLog = tasks.filter(t => t.completed).map(t => t.text).join(', ') || 'No activities logged.';
    setIsSuggestionsLoading(true);
    getMoodBasedRecommendations({ mood, activityLog })
      .then(result => {
        setRecommendations(result.recommendations);
      })
      .catch(console.error)
      .finally(() => setIsSuggestionsLoading(false));
  };

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  const memoizedTaskManager = useMemo(() => (
    <TaskManager tasks={tasks} setTasks={handleUpdateTasks} isLoading={isTasksLoading} />
  ), [tasks, isTasksLoading]);

  const memoizedProgressDashboard = useMemo(() => (
    <ProgressDashboard tasks={tasks} />
  ), [tasks]);

  const memoizedMoodManager = useMemo(() => (
    <MoodManager
      onMoodSelect={handleMoodSelect}
      recommendations={recommendations}
      isLoading={isSuggestionsLoading}
    />
  ), [recommendations, isSuggestionsLoading]);

  if (authLoading || isLoading) {
    return (
      <main className="flex min-h-screen flex-col items-center p-4 md:p-8 lg:p-12 bg-secondary">
        <div className="w-full max-w-7xl space-y-8">
          <Skeleton className="h-10 w-1/4" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-48 w-full" />
            </div>
            <div className="space-y-6">
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-48 w-full" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen bg-secondary p-4 sm:p-6 md:p-8 overflow-hidden">
        <div className="absolute top-0 -left-4 w-72 h-72 bg-primary/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute top-0 -right-4 w-72 h-72 bg-accent/20 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-primary/10 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>

      <div className="relative z-10 w-full max-w-screen-xl mx-auto">
        <DashboardHeader
          onEditProfile={() => setProfileDialogOpen(true)}
          onSignOut={handleSignOut}
          hasProfile={!!profile}
          isSynced={isSynced}
        />

        <ProfileCreationDialog
          isOpen={isProfileDialogOpen}
          setIsOpen={setProfileDialogOpen}
          onProfileCreated={handleProfileCreated}
          existingProfile={profile}
        />
        
        {!profile ? (
          <div className="flex flex-col items-center justify-center rounded-2xl bg-card/80 backdrop-blur-sm border border-border/20 p-12 mt-8 text-center" style={{ minHeight: 'calc(100vh - 200px)' }}>
            <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Bot className="w-8 h-8"/>
            </div>
            <h2 className="text-3xl font-bold font-headline mb-4 text-card-foreground">Welcome to LifeOS AI</h2>
            <p className="text-muted-foreground mb-8 max-w-md">
              Let's create your personalized profile to unlock AI-powered task lists, recommendations, and insights for a more balanced life.
            </p>
            <Button onClick={() => setProfileDialogOpen(true)} size="lg">
              Create My AI Profile
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 mt-8">
            <div className="lg:col-span-3 animate-in fade-in slide-in-from-left-8 duration-500">
              {memoizedTaskManager}
            </div>
            <div className="lg:col-span-2 space-y-8 animate-in fade-in slide-in-from-right-8 duration-500">
              {memoizedProgressDashboard}
              {memoizedMoodManager}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default function DashboardPage() {
  return (
    <AuthProvider>
      <DashboardContent />
    </AuthProvider>
  );
}

    