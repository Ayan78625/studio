"use client"

import { DashboardLayout } from "@/components/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, UserCheck, UserMinus, DollarSign, Plus, Trash2, BellRing, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { useFirestore, useCollection, useMemoFirebase, deleteDocumentNonBlocking, useUser } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import { isAfter, isBefore, startOfToday, isSameMonth, parseISO, addDays } from "date-fns";

export default function Dashboard() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();

  const membersQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'members');
  }, [firestore, user]);
  
  const { data: members, isLoading } = useCollection(membersQuery);

  const metrics = useMemo(() => {
    if (!members) return { total: 0, active: 0, expired: 0, revenue: 0, expiringSoon: 0 };
    
    const today = startOfToday();
    const nextWeek = addDays(today, 7);

    const active = members.filter(m => {
      const endDate = parseISO(m.endDate);
      return isAfter(endDate, today) || endDate.getTime() === today.getTime();
    });

    const expired = members.filter(m => isBefore(parseISO(m.endDate), today));
    
    const revenue = members
      .filter(m => isSameMonth(parseISO(m.startDate), today))
      .reduce((acc, m) => acc + (Number(m.feesAmount) || 0), 0);

    const expiringSoon = members.filter(m => {
      const endDate = parseISO(m.endDate);
      return isAfter(endDate, today) && isBefore(endDate, nextWeek);
    }).length;

    return {
      total: members.length,
      active: active.length,
      expired: expired.length,
      revenue,
      expiringSoon
    };
  }, [members]);

  const handleRemind = (name: string) => {
    toast({
      title: "Reminder Sent",
      description: `Sent a membership renewal reminder to ${name}.`,
    });
  };

  const handleRemove = (id: string, name: string) => {
    const docRef = doc(firestore, 'members', id);
    deleteDocumentNonBlocking(docRef);
    toast({
      title: "Member Removed",
      description: `${name} has been removed from the database.`,
    });
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex h-[50vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }
  
  return (
    <DashboardLayout>
      <div className="flex flex-col space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight">Overview</h2>
          <Button asChild className="rounded-full shadow-lg">
            <Link href="/members">
              <Plus className="mr-2 h-4 w-4" />
              Add Member
            </Link>
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="soft-shadow border-none bg-card/60">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Members</CardTitle>
              <Users className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.total}</div>
              <p className="text-xs text-muted-foreground">Current registered members</p>
            </CardContent>
          </Card>
          <Card className="soft-shadow border-none bg-card/60">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active Members</CardTitle>
              <UserCheck className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.active}</div>
              <p className="text-xs text-emerald-500">Currently active plans</p>
            </CardContent>
          </Card>
          <Card className="soft-shadow border-none bg-card/60">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Expired Members</CardTitle>
              <UserMinus className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.expired}</div>
              <p className="text-xs text-muted-foreground">{metrics.expiringSoon} expiring this week</p>
            </CardContent>
          </Card>
          <Card className="soft-shadow border-none bg-card/60">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Monthly Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${metrics.revenue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Collected this month</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <Card className="col-span-4 soft-shadow border-none bg-card/60">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {members && members.slice(0, 5).map((member) => (
                  <div key={member.id} className="flex items-center space-x-4">
                    <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                      <UserCheck className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium">{member.fullName}</p>
                      <p className="text-xs text-muted-foreground">Registered on {member.startDate.split('T')[0]}</p>
                    </div>
                  </div>
                ))}
                {(!members || members.length === 0) && (
                  <p className="text-center text-sm text-muted-foreground py-4">No recent activity</p>
                )}
              </div>
            </CardContent>
          </Card>
          <Card className="col-span-3 soft-shadow border-none bg-card/60">
            <CardHeader>
              <CardTitle>Status Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                 {members && members.length === 0 && (
                   <div className="text-center py-8">
                     <Users className="h-12 w-12 text-muted-foreground/20 mx-auto mb-3" />
                     <p className="text-sm text-muted-foreground font-medium">No members added yet</p>
                     <Button asChild variant="link" className="text-primary mt-2">
                       <Link href="/members">Add your first member</Link>
                     </Button>
                   </div>
                 )}
                 {members && members.slice(0, 3).map((item) => (
                  <div key={item.id} className="flex items-center justify-between border-b border-white/5 pb-3 last:border-0 last:pb-0">
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center font-bold">
                        {item.fullName.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{item.fullName}</p>
                        <p className="text-xs text-muted-foreground">{item.status}</p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-primary hover:bg-primary/10"
                        onClick={() => handleRemind(item.fullName)}
                      >
                        <BellRing className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-destructive hover:bg-destructive/10"
                        onClick={() => handleRemove(item.id, item.fullName)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                 ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
