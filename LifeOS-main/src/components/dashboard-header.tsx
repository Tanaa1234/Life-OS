
import { Icons } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { User, LogOut, Cloud, CloudOff } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils";

type DashboardHeaderProps = {
  onEditProfile: () => void;
  onSignOut: () => void;
  hasProfile: boolean;
  isSynced: boolean;
};

export function DashboardHeader({ onEditProfile, onSignOut, hasProfile, isSynced }: DashboardHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-8 animate-in fade-in-0 duration-500">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-card rounded-lg border border-border/40">
          <Icons.logo className="w-7 h-7 text-primary" />
        </div>
        <h1 className="text-3xl font-bold font-headline text-foreground">
          LifeOS Dashboard
        </h1>
      </div>
      <div className="flex items-center gap-2">
         <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center gap-1 text-sm font-medium p-2 rounded-md bg-card/80 border border-border/20">
                {isSynced ? (
                  <Cloud className="h-5 w-5 text-green-500" />
                ) : (
                  <CloudOff className="h-5 w-5 text-destructive" />
                )}
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p>{isSynced ? "Data synced with cloud" : "Data not synced, offline mode"}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        {hasProfile && (
          <Button variant="outline" onClick={onEditProfile} className="flex items-center gap-2">
            <User className="h-4 w-4" />
            <span>Edit Profile</span>
          </Button>
        )}
        <Button variant="ghost" onClick={onSignOut} className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </Button>
      </div>
    </div>
  );
}
