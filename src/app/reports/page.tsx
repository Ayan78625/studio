
"use client"

import { useMemo } from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell } from "recharts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Calendar, DollarSign, TrendingUp, UserX, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import { format, parseISO, startOfToday, isAfter, isBefore, addDays, subMonths, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";

export default function ReportsPage() {
  const { toast } = useToast();
  const firestore = useFirestore();

  const membersQuery = useMemoFirebase(() => collection(firestore, 'members'), [firestore]);
  const { data: members, isLoading } = useCollection(membersQuery);

  const stats = useMemo(() => {
    if (!members) return { monthlyIncome: 0, pendingRenewals: 0, attritionRate: 0, avgPlanValue: 0, revenueData: [], expiringSoon: [] };

    const today = startOfToday();
    const nextWeek = addDays(today, 7);

    // Income for current month
    const monthlyIncome = members
      .filter(m => {
        const startDate = parseISO(m.startDate);
        return isWithinInterval(startDate, { start: startOfMonth(today), end: endOfMonth(today) });
      })
      .reduce((acc, m) => acc + (Number(m.feesAmount) || 0), 0);

    // Pending renewals (expiring in next 7 days)
    const expiringSoon = members.filter(m => {
      const endDate = parseISO(m.endDate);
      return isAfter(endDate, today) && isBefore(endDate, nextWeek);
    });

    // Avg plan value
    const activeMembers = members.filter(m => isAfter(parseISO(m.endDate), today));
    const avgPlanValue = activeMembers.length > 0 
      ? activeMembers.reduce((acc, m) => acc + (Number(m.feesAmount) || 0), 0) / activeMembers.length 
      : 0;

    // Attrition Rate (Simplified: expired vs total)
    const expiredCount = members.filter(m => isBefore(parseISO(m.endDate), today)).length;
    const attritionRate = members.length > 0 ? (expiredCount / members.length) * 100 : 0;

    // Last 6 months revenue chart data
    const revenueData = Array.from({ length: 6 }).map((_, i) => {
      const monthDate = subMonths(today, 5 - i);
      const monthLabel = format(monthDate, 'MMM');
      const total = members
        .filter(m => {
          const startDate = parseISO(m.startDate);
          return isWithinInterval(startDate, { start: startOfMonth(monthDate), end: endOfMonth(monthDate) });
        })
        .reduce((acc, m) => acc + (Number(m.feesAmount) || 0), 0);
      
      return { month: monthLabel, total };
    });

    return {
      monthlyIncome,
      pendingRenewals: expiringSoon.length,
      attritionRate: attritionRate.toFixed(1),
      avgPlanValue: avgPlanValue.toFixed(2),
      revenueData,
      expiringSoon
    };
  }, [members]);

  const handleNotify = (name: string) => {
    toast({
      title: "Notification Sent",
      description: `A renewal notice has been sent to ${name}.`,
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
        <div className="flex flex-col gap-1">
          <h2 className="text-3xl font-bold tracking-tight">Financial Reports</h2>
          <p className="text-muted-foreground">Insights into revenue and membership cycles.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="soft-shadow border-none bg-card/60">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Monthly Income</CardTitle>
              <DollarSign className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${stats.monthlyIncome.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground font-medium">Current month collection</p>
            </CardContent>
          </Card>
          <Card className="soft-shadow border-none bg-card/60">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>
              <Calendar className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingRenewals}</div>
              <p className="text-xs text-muted-foreground">Next 7 days</p>
            </CardContent>
          </Card>
          <Card className="soft-shadow border-none bg-card/60">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Inactive Rate</CardTitle>
              <UserX className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.attritionRate}%</div>
              <p className="text-xs text-muted-foreground">Overall expired memberships</p>
            </CardContent>
          </Card>
           <Card className="soft-shadow border-none bg-card/60">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Avg Plan Value</CardTitle>
              <TrendingUp className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${stats.avgPlanValue}</div>
              <p className="text-xs text-muted-foreground">Based on active plans</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Card className="soft-shadow border-none bg-card/60">
            <CardHeader>
              <CardTitle>Revenue Analytics</CardTitle>
              <CardDescription>Income trends for the last 6 months</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px] mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.revenueData}>
                  <XAxis 
                    dataKey="month" 
                    stroke="#888888" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <YAxis 
                    stroke="#888888" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                    tickFormatter={(value) => `$${value}`}
                  />
                  <Tooltip 
                    cursor={{fill: 'rgba(255,255,255,0.05)'}}
                    contentStyle={{ backgroundColor: '#2a2f36', border: 'none', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="total" radius={[8, 8, 0, 0]}>
                    {stats.revenueData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === stats.revenueData.length - 1 ? '#129FF3' : '#32383f'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="soft-shadow border-none bg-card/60">
            <CardHeader>
              <CardTitle>Expiring Soon (Next 7 Days)</CardTitle>
              <CardDescription>Members requiring urgent renewal attention</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent border-white/5">
                    <TableHead className="text-muted-foreground">Member</TableHead>
                    <TableHead className="text-muted-foreground">Expiry Date</TableHead>
                    <TableHead className="text-right text-muted-foreground">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stats.expiringSoon.map((member) => (
                    <TableRow key={member.id} className="hover:bg-white/5 border-white/5">
                      <TableCell>
                        <div className="font-medium">{member.fullName}</div>
                        <div className="text-xs text-muted-foreground">{member.membershipPlanId} Months</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-amber-500 border-amber-500/50 bg-amber-500/10">
                          {format(parseISO(member.endDate), 'yyyy-MM-dd')}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge 
                          className="cursor-pointer hover:bg-primary transition-colors"
                          onClick={() => handleNotify(member.fullName)}
                        >
                          Notify
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                  {stats.expiringSoon.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                        No memberships expiring soon
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
