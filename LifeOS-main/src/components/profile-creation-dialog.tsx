
import { useState, useRef, useEffect } from "react";
import { createProfile } from "@/ai/flows/ai-profile-creation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Bot, User, Loader2, Sparkles } from "lucide-react";
import type { Profile } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

type ProfileCreationDialogProps = {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  onProfileCreated: (profile: Profile) => void;
  existingProfile: Profile | null;
};

type Message = {
  sender: 'user' | 'ai';
  text: string;
};

export function ProfileCreationDialog({ isOpen, setIsOpen, onProfileCreated, existingProfile }: ProfileCreationDialogProps) {
  const [conversation, setConversation] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const GREETING_TEXT = existingProfile 
    ? "Let's update your profile. In a few sentences, describe what's new or what you'd like to change."
    : "Hello! To create your AI profile, please describe your daily life, work, family, health, and goals in a few sentences. The more detail, the better!";

  useEffect(() => {
    if (isOpen) {
      setConversation([{ sender: 'ai', text: GREETING_TEXT }]);
      setInputValue("");
    }
  }, [isOpen, GREETING_TEXT]);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [conversation]);

  const handleGenerateProfile = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = { sender: 'user', text: inputValue };
    setConversation(prev => [...prev, userMessage]);
    setIsLoading(true);
    setInputValue("");
    
    try {
      toast({
        title: 'Analyzing Input...',
        description: 'Your AI assistant is crafting your profile.',
      });

      const result = await createProfile({ initialMessage: userMessage.text });
      
      const newProfile: Profile = {
        ...result,
        preferences: existingProfile?.preferences || 'Generate a balanced list of 5-7 tasks for the day.',
      };
      
      onProfileCreated(newProfile);
      setIsOpen(false);

    } catch (error) {
      console.error("Error creating profile:", error);
      toast({
        title: 'Error',
        description: 'Could not create your profile. Please try again.',
        variant: 'destructive',
      });
      const errorMessage: Message = { sender: 'ai', text: "Sorry, I encountered an error. Please try again." };
      setConversation(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[525px] grid-rows-[auto_1fr_auto] max-h-[90vh] flex flex-col p-0">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="font-headline">{existingProfile ? "Update" : "Create"} Your AI Profile</DialogTitle>
          <DialogDescription>
            Describe your life, and the AI will build your personalized profile.
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto p-6" ref={scrollAreaRef}>
          <div className="space-y-4">
            {conversation.map((message, index) => (
              <div key={index} className={`flex items-start gap-3 ${message.sender === 'user' ? 'justify-end' : ''}`}>
                {message.sender === 'ai' && <Bot className="w-6 h-6 text-primary flex-shrink-0" />}
                <div className={`rounded-lg px-4 py-2 max-w-[80%] ${message.sender === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                  <p className="text-sm">{message.text}</p>
                </div>
                {message.sender === 'user' && <User className="w-6 h-6 text-muted-foreground flex-shrink-0" />}
              </div>
            ))}
            {isLoading && (
              <div className="flex items-start gap-3">
                <Bot className="w-6 h-6 text-primary flex-shrink-0" />
                <div className="rounded-lg px-4 py-2 bg-muted flex items-center">
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                </div>
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="p-4 border-t bg-background">
          <div className="w-full flex flex-col gap-2">
             <Textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Tell me about your life..."
              disabled={isLoading}
              className="min-h-[80px]"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleGenerateProfile();
                }
              }}
            />
            <Button onClick={handleGenerateProfile} disabled={isLoading || !inputValue.trim()} className="w-full">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  {existingProfile ? "Update Profile" : "Generate My Profile"}
                </>
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
