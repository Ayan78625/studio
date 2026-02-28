
"use client"

import { DashboardLayout } from "@/components/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, UserCheck, UserMinus, DollarSign, Plus, Trash2, BellRing } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const { toast } = useToast();
  const [metrics, setMetrics] = useState({
    total: 124,
    active: 98,
    expired: 26,
    revenue: 4520,
  });

  const [upcomingExpirations, setUpcomingExpirations] = useState([
    { id: 1, name: "Alex Johnson", days: 2 },
    { id: 2, name: "Maria Garcia", days: 4 },
    { id: 3, name: "Steve Smith", days: 6 },
  ]);

  const handleRemind = (name: string) => {
    toast({
      title: "Reminder Sent",
      description: `Sent a membership renewal reminder to ${name}.`,
    });
  };

  const handleRemove = (id: number, name: string) => {
    setUpcomingExpirations(prev => prev.filter(item => item.id !== id));
    toast({
      title: "Member Removed",
      description: `${name} has been removed from the upcoming list.`,
    });
  };
  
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
              <p className="text-xs text-muted-foreground">+2 from last month</p>
            </CardContent>
          </Card>
          <Card className="soft-shadow border-none bg-card/60">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active Members</CardTitle>
              <UserCheck className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.active}</div>
              <p className="text-xs text-emerald-500">79% retention rate</p>
            </CardContent>
          </Card>
          <Card className="soft-shadow border-none bg-card/60">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Expired Members</CardTitle>
              <UserMinus className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.expired}</div>
              <p className="text-xs text-muted-foreground">12 expiring this week</p>
            </CardContent>
          </Card>
          <Card className="soft-shadow border-none bg-card/60">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Monthly Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${metrics.revenue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">+12% from last month</p>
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
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex items-center space-x-4">
                    <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                      <UserCheck className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium">New member registered</p>
                      <p className="text-xs text-muted-foreground">Member updated their 12-month plan</p>
                    </div>
                    <div className="text-xs text-muted-foreground">{i * 2}h ago</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          <Card className="col-span-3 soft-shadow border-none bg-card/60">
            <CardHeader>
              <CardTitle>Upcoming Expirations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                 {upcomingExpirations.map((item) => (
                  <div key={item.id} className="flex items-center justify-between border-b border-white/5 pb-3 last:border-0 last:pb-0">
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center font-bold">
                        {item.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{item.name}</p>
                        <p className="text-xs text-muted-foreground">Expires in {item.days} days</p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-primary hover:bg-primary/10"
                        onClick={() => handleRemind(item.name)}
                      >
                        <BellRing className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-destructive hover:bg-destructive/10"
                        onClick={() => handleRemove(item.id, item.name)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                 ))}
                 {upcomingExpirations.length === 0 && (
                   <p className="text-center text-sm text-muted-foreground py-4">No upcoming expirations</p>
                 )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Button size="icon" className="fixed bottom-20 right-6 h-14 w-14 rounded-full shadow-2xl md:hidden z-40">
        <Link href="/members">
          <Plus className="h-6 w-6" />
        </Link>
      </Button>
    </DashboardLayout>
  );
}
