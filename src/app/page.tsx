"use client"

import { DashboardLayout } from "@/components/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, UserCheck, UserMinus, DollarSign, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useState, useEffect } from "react";

export default function Dashboard() {
  const [metrics, setMetrics] = useState({
    total: 124,
    active: 98,
    expired: 26,
    revenue: 4520,
  });

  // Simulated hydration-safe random or state updates would go here
  
  return (
    <DashboardLayout>
      <div className="flex flex-col space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight">Overview</h2>
          <Button asChild className="rounded-full shadow-lg">
            <Link href="/members?add=true">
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
                      <p className="text-xs text-muted-foreground">Alex Johnson joined the 12-month plan</p>
                    </div>
                    <div className="text-xs text-muted-foreground">2h ago</div>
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
                 {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center font-bold">
                        {String.fromCharCode(64 + i)}
                      </div>
                      <div>
                        <p className="text-sm font-medium">Member {i}</p>
                        <p className="text-xs text-muted-foreground">Expires in {i * 2} days</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" className="text-xs">Remind</Button>
                  </div>
                 ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Button size="icon" className="fixed bottom-20 right-6 h-14 w-14 rounded-full shadow-2xl md:hidden z-40">
        <Link href="/members?add=true">
          <Plus className="h-6 w-6" />
        </Link>
      </Button>
    </DashboardLayout>
  );
}
