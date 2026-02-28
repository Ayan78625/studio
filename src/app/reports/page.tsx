
"use client"

import { DashboardLayout } from "@/components/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell } from "recharts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Calendar, DollarSign, TrendingUp, UserX } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const REVENUE_DATA = [
  { month: "Jan", total: 4200 },
  { month: "Feb", total: 3800 },
  { month: "Mar", total: 5100 },
  { month: "Apr", total: 4600 },
  { month: "May", total: 5800 },
  { month: "Jun", total: 6200 },
];

const EXPIRING_SOON = [
  { name: "John Smith", phone: "555-0987", plan: "1 Month", expires: "2024-03-28" },
  { name: "Emily Blunt", phone: "555-1234", plan: "3 Months", expires: "2024-03-30" },
  { name: "Robert De Niro", phone: "555-4567", plan: "12 Months", expires: "2024-04-01" },
  { name: "Brad Pitt", phone: "555-8901", plan: "6 Months", expires: "2024-04-02" },
];

export default function ReportsPage() {
  const { toast } = useToast();

  const handleNotify = (name: string) => {
    toast({
      title: "Notification Sent",
      description: `A renewal notice has been sent to ${name}.`,
    });
  };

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
              <div className="text-2xl font-bold">$5,800.00</div>
              <p className="text-xs text-emerald-500 font-medium flex items-center">
                <TrendingUp className="h-3 w-3 mr-1" />
                +15.2% from last month
              </p>
            </CardContent>
          </Card>
          <Card className="soft-shadow border-none bg-card/60">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Pending Renewals</CardTitle>
              <Calendar className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">18</div>
              <p className="text-xs text-muted-foreground">Potential revenue: $2,450</p>
            </CardContent>
          </Card>
          <Card className="soft-shadow border-none bg-card/60">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Attrition Rate</CardTitle>
              <UserX className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">4.2%</div>
              <p className="text-xs text-destructive font-medium">-0.8% improvement</p>
            </CardContent>
          </Card>
           <Card className="soft-shadow border-none bg-card/60">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium">Avg Plan Value</CardTitle>
              <TrendingUp className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">$345.00</div>
              <p className="text-xs text-muted-foreground">Based on current active plans</p>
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
                <BarChart data={REVENUE_DATA}>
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
                    {REVENUE_DATA.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === REVENUE_DATA.length - 1 ? '#129FF3' : '#32383f'} />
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
                  {EXPIRING_SOON.map((member) => (
                    <TableRow key={member.phone} className="hover:bg-white/5 border-white/5">
                      <TableCell>
                        <div className="font-medium">{member.name}</div>
                        <div className="text-xs text-muted-foreground">{member.plan}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-amber-500 border-amber-500/50 bg-amber-500/10">
                          {member.expires}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge 
                          className="cursor-pointer hover:bg-primary transition-colors"
                          onClick={() => handleNotify(member.name)}
                        >
                          Notify
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
