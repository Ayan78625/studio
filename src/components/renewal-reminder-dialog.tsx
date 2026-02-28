"use client"

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Sparkles, Copy, Check, Send } from 'lucide-react';
import { generateRenewalReminders, GenerateRenewalRemindersOutput } from '@/ai/flows/generate-renewal-reminders';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from './ui/skeleton';

interface RenewalReminderDialogProps {
  member: {
    name: string;
    plan: string;
    endDate: string;
    daysUntilExpiry: number;
  } | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RenewalReminderDialog({ member, open, onOpenChange }: RenewalReminderDialogProps) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GenerateRenewalRemindersOutput | null>(null);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!member) return;
    setLoading(true);
    setResult(null);
    try {
      const data = await generateRenewalReminders({
        memberName: member.name,
        membershipPlan: member.plan,
        endDate: member.endDate,
        daysUntilExpiry: member.daysUntilExpiry,
        gymName: "StrideAdmin"
      });
      setResult(data);
    } catch (error) {
      toast({
        title: "AI Generation Error",
        description: "Could not generate reminder. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (result) {
      navigator.clipboard.writeText(result.reminderMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: "Copied to clipboard" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] glass soft-shadow border-none">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            AI Renewal Reminder
          </DialogTitle>
          <DialogDescription>
            Generate a personalized message for {member?.name} whose membership expires in {member?.daysUntilExpiry} days.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {!result && !loading && (
            <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-2xl bg-muted/20">
              <Sparkles className="h-10 w-10 text-primary/40 mb-4" />
              <p className="text-sm text-center text-muted-foreground mb-6">
                Click generate to create a professional renewal message using AI.
              </p>
              <Button onClick={handleGenerate} className="rounded-full px-8">
                Generate Message
              </Button>
            </div>
          )}

          {loading && (
            <div className="space-y-3">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-4 w-1/2" />
              <div className="flex gap-2">
                <Skeleton className="h-10 w-20" />
                <Skeleton className="h-10 w-20" />
              </div>
            </div>
          )}

          {result && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-primary uppercase tracking-wider">Suggested Message</p>
                <div className="relative p-4 rounded-xl bg-background/50 border group">
                  <p className="text-sm leading-relaxed">{result.reminderMessage}</p>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={copyToClipboard}
                  >
                    {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-primary uppercase tracking-wider">Recommended Subject Lines</p>
                <div className="space-y-2">
                  {result.subjectLines.map((subject, idx) => (
                    <div key={idx} className="text-sm p-2 rounded-lg bg-muted/40 border-l-2 border-primary">
                      {subject}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
          {result && (
            <Button className="gap-2">
              <Send className="h-4 w-4" />
              Send to Member
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
