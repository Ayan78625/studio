
"use client"

import { useState, useMemo, useEffect } from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Search, 
  Plus, 
  MoreVertical, 
  Edit2, 
  Trash2, 
  Phone, 
  Calendar, 
  ShieldCheck,
  AlertCircle,
  Sparkles,
  UserX
} from "lucide-react";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { MEMBERSHIP_PLANS, calculateEndDate, getStatus } from "@/lib/membership-utils";
import { format } from "date-fns";
import { RenewalReminderDialog } from "@/components/renewal-reminder-dialog";

// Mock data
const INITIAL_MEMBERS = [
  { id: '1', name: 'John Doe', phone: '555-0101', plan: '12 Months', fees: 1200, startDate: '2023-01-15', endDate: '2024-01-15', status: 'Active' },
  { id: '2', name: 'Jane Smith', phone: '555-0102', plan: '3 Months', fees: 350, startDate: '2024-02-01', endDate: '2024-05-01', status: 'Active' },
  { id: '3', name: 'Mike Ross', phone: '555-0103', plan: '1 Month', fees: 150, startDate: '2023-12-01', endDate: '2024-01-01', status: 'Expired' },
  { id: '4', name: 'Sarah Wilson', phone: '555-0104', plan: '6 Months', fees: 650, startDate: '2023-09-10', endDate: '2024-03-10', status: 'Active' },
];

export default function MembersPage() {
  const [members, setMembers] = useState(INITIAL_MEMBERS);
  const [search, setSearch] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isReminderOpen, setIsReminderOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<any>(null);
  const { toast } = useToast();

  // Form state
  const [newMember, setNewMember] = useState({
    name: '',
    phone: '',
    plan: '1',
    fees: '',
    startDate: format(new Date(), 'yyyy-MM-dd')
  });

  const filteredMembers = useMemo(() => {
    return members.filter(m => 
      m.name.toLowerCase().includes(search.toLowerCase()) || 
      m.phone.includes(search)
    );
  }, [members, search]);

  const handleDelete = (id: string) => {
    setMembers(prev => prev.filter(m => m.id !== id));
    toast({
      title: "Deleted",
      description: "Member removed from database.",
    });
  };

  const clearExpiredMembers = () => {
    const expiredCount = members.filter(m => m.status === 'Expired').length;
    if (expiredCount === 0) {
      toast({
        title: "No expired members",
        description: "All members currently have active plans.",
      });
      return;
    }
    setMembers(prev => prev.filter(m => m.status !== 'Expired'));
    toast({
      title: "Clean Up Complete",
      description: `Removed ${expiredCount} expired member accounts.`,
    });
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    const planMonths = parseInt(newMember.plan);
    const endDate = calculateEndDate(new Date(newMember.startDate), planMonths);
    const status = getStatus(endDate);

    const member = {
      id: Math.random().toString(36).substring(7),
      name: newMember.name,
      phone: newMember.phone,
      plan: `${planMonths} Month${planMonths > 1 ? 's' : ''}`,
      fees: parseFloat(newMember.fees),
      startDate: newMember.startDate,
      endDate: format(endDate, 'yyyy-MM-dd'),
      status
    };

    setMembers([member, ...members]);
    setIsAddOpen(false);
    toast({
      title: "Success",
      description: "Member added successfully!",
    });
    setNewMember({ name: '', phone: '', plan: '1', fees: '', startDate: format(new Date(), 'yyyy-MM-dd') });
  };

  const openReminder = (member: any) => {
    setSelectedMember({
      name: member.name,
      plan: member.plan,
      endDate: format(new Date(member.endDate), 'MMMM dd, yyyy'),
      daysUntilExpiry: Math.ceil((new Date(member.endDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24))
    });
    setIsReminderOpen(true);
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-3xl font-bold tracking-tight">Members</h2>
            <p className="text-sm text-muted-foreground">{members.length} total members registered</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search members..." 
                className="pl-9 h-11 bg-card/60"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Button variant="outline" size="lg" className="h-11 px-4 rounded-xl border-white/10 hover:bg-destructive/10 hover:text-destructive hidden sm:flex" onClick={clearExpiredMembers}>
              <UserX className="mr-2 h-4 w-4" />
              Clear Expired
            </Button>
            <Button size="lg" className="h-11 px-6 rounded-xl shadow-lg" onClick={() => setIsAddOpen(true)}>
              <Plus className="mr-2 h-5 w-5" />
              Add
            </Button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredMembers.map((member) => (
            <Card key={member.id} className="soft-shadow border-none bg-card/60 overflow-hidden transition-all hover:translate-y-[-4px] hover:bg-card/80 group">
              <CardContent className="p-0">
                <div className="p-5 flex flex-col h-full">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary text-xl font-bold">
                        {member.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-bold text-lg leading-tight">{member.name}</h3>
                        <Badge 
                          variant={member.status === 'Active' ? 'default' : 'destructive'}
                          className={member.status === 'Active' ? 'bg-emerald-500 hover:bg-emerald-600' : ''}
                        >
                          {member.status}
                        </Badge>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="rounded-full">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="glass">
                        <DropdownMenuItem className="cursor-pointer">
                          <Edit2 className="mr-2 h-4 w-4" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="cursor-pointer text-destructive focus:text-destructive"
                          onSelect={() => handleDelete(member.id)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                        {member.status === 'Expired' && (
                          <DropdownMenuItem className="cursor-pointer text-primary focus:text-primary" onSelect={() => openReminder(member)}>
                            <Sparkles className="mr-2 h-4 w-4" /> AI Reminder
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="space-y-3 flex-1">
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Phone className="h-4 w-4 mr-2 text-primary" />
                      {member.phone}
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <ShieldCheck className="h-4 w-4 mr-2 text-primary" />
                      Plan: {member.plan}
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4 mr-2 text-primary" />
                      Ends: {format(new Date(member.endDate), 'MMM dd, yyyy')}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/5 flex items-center justify-between">
                    <div className="text-sm">
                      <span className="text-muted-foreground">Paid: </span>
                      <span className="font-bold">${member.fees}</span>
                    </div>
                    {member.status === 'Expired' ? (
                      <div className="flex gap-2">
                        <Button size="sm" variant="ghost" className="text-xs h-8 text-destructive hover:bg-destructive/10" onClick={() => handleDelete(member.id)}>
                          <Trash2 className="h-3 w-3 mr-1" />
                          Remove
                        </Button>
                        <Button size="sm" variant="outline" className="text-xs h-8 border-primary text-primary hover:bg-primary/10" onClick={() => openReminder(member)}>
                          <Sparkles className="h-3 w-3 mr-1" />
                          Remind
                        </Button>
                      </div>
                    ) : (
                      <div className="text-[10px] text-emerald-500 flex items-center">
                        <AlertCircle className="h-3 w-3 mr-1" />
                        Payment Clear
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Add Member Dialog */}
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogContent className="sm:max-w-[450px] glass soft-shadow border-none">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">Add New Member</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddMember} className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input 
                    id="name" 
                    placeholder="Enter full name" 
                    required 
                    value={newMember.name}
                    onChange={e => setNewMember({...newMember, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input 
                    id="phone" 
                    placeholder="555-0123" 
                    required 
                    value={newMember.phone}
                    onChange={e => setNewMember({...newMember, phone: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="plan">Membership Plan</Label>
                  <Select value={newMember.plan} onValueChange={val => setNewMember({...newMember, plan: val})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select plan" />
                    </SelectTrigger>
                    <SelectContent>
                      {MEMBERSHIP_PLANS.map(p => (
                        <SelectItem key={p.value} value={p.value.toString()}>{p.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fees">Fees Amount ($)</Label>
                  <Input 
                    id="fees" 
                    type="number" 
                    placeholder="0.00" 
                    required 
                    value={newMember.fees}
                    onChange={e => setNewMember({...newMember, fees: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="start">Start Date</Label>
                  <Input 
                    id="start" 
                    type="date" 
                    required 
                    value={newMember.startDate}
                    onChange={e => setNewMember({...newMember, startDate: e.target.value})}
                  />
                </div>
              </div>
              <DialogFooter className="pt-4">
                <Button type="button" variant="ghost" onClick={() => setIsAddOpen(false)}>Cancel</Button>
                <Button type="submit" className="px-8 rounded-xl">Save Member</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* AI Reminder Dialog */}
        <RenewalReminderDialog 
          member={selectedMember} 
          open={isReminderOpen} 
          onOpenChange={setIsReminderOpen} 
        />
      </div>
    </DashboardLayout>
  );
}
