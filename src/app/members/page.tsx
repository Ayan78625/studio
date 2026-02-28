
"use client"

import { useState, useMemo } from "react";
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
  UserX,
  Loader2,
  Users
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
import { format, parseISO } from "date-fns";
import { RenewalReminderDialog } from "@/components/renewal-reminder-dialog";
import { useFirestore, useCollection, useMemoFirebase, setDocumentNonBlocking, deleteDocumentNonBlocking, useUser } from "@/firebase";
import { collection, doc } from "firebase/firestore";

export default function MembersPage() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();
  const [search, setSearch] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isReminderOpen, setIsReminderOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<any>(null);

  const membersQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'members');
  }, [firestore, user]);

  const { data: members, isLoading } = useCollection(membersQuery);

  // Form state
  const [newMember, setNewMember] = useState({
    name: '',
    phone: '',
    plan: '1',
    fees: '',
    startDate: format(new Date(), 'yyyy-MM-dd')
  });

  const filteredMembers = useMemo(() => {
    if (!members) return [];
    return members.filter(m => 
      m.fullName.toLowerCase().includes(search.toLowerCase()) || 
      m.phoneNumber.includes(search)
    );
  }, [members, search]);

  const handleDelete = (id: string, name: string) => {
    const docRef = doc(firestore, 'members', id);
    deleteDocumentNonBlocking(docRef);
    toast({
      title: "Deleted",
      description: `${name} has been removed from database.`,
    });
  };

  const clearExpiredMembers = () => {
    if (!members) return;
    const expiredMembers = members.filter(m => m.status === 'Expired');
    if (expiredMembers.length === 0) {
      toast({
        title: "No expired members",
        description: "All members currently have active plans.",
      });
      return;
    }

    expiredMembers.forEach(m => {
      const docRef = doc(firestore, 'members', m.id);
      deleteDocumentNonBlocking(docRef);
    });

    toast({
      title: "Clean Up Complete",
      description: `Removed ${expiredMembers.length} expired member accounts.`,
    });
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    const planMonths = parseInt(newMember.plan);
    const startDate = new Date(newMember.startDate);
    const endDate = calculateEndDate(startDate, planMonths);
    const status = getStatus(endDate);

    // Generate a new document reference to get a unique ID
    const membersCol = collection(firestore, 'members');
    const newMemberRef = doc(membersCol);

    const memberData = {
      id: newMemberRef.id, // CRITICAL: Must match the document ID for security rules
      fullName: newMember.name,
      phoneNumber: newMember.phone,
      membershipPlanId: newMember.plan,
      feesAmount: parseFloat(newMember.fees),
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      status,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Use setDocumentNonBlocking with the pre-generated ID
    setDocumentNonBlocking(newMemberRef, memberData, { merge: true });

    setIsAddOpen(false);
    toast({
      title: "Success",
      description: "Member added successfully!",
    });
    setNewMember({ name: '', phone: '', plan: '1', fees: '', startDate: format(new Date(), 'yyyy-MM-dd') });
  };

  const openReminder = (member: any) => {
    setSelectedMember({
      name: member.fullName,
      plan: `${member.membershipPlanId} Month${Number(member.membershipPlanId) > 1 ? 's' : ''}`,
      endDate: format(parseISO(member.endDate), 'MMMM dd, yyyy'),
      daysUntilExpiry: Math.ceil((parseISO(member.endDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24))
    });
    setIsReminderOpen(true);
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
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-3xl font-bold tracking-tight">Members</h2>
            <p className="text-sm text-muted-foreground">{(members || []).length} total members registered</p>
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

        {(!members || members.length === 0) && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Users className="h-16 w-16 text-muted-foreground/20 mb-4" />
            <h3 className="text-xl font-bold mb-2">No members added yet</h3>
            <p className="text-muted-foreground max-w-xs mb-6">Start managing your gym by adding your first member to the system.</p>
            <Button size="lg" className="rounded-xl px-8" onClick={() => setIsAddOpen(true)}>
              <Plus className="mr-2 h-5 w-5" />
              Add First Member
            </Button>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredMembers.map((member) => (
            <Card key={member.id} className="soft-shadow border-none bg-card/60 overflow-hidden transition-all hover:translate-y-[-4px] hover:bg-card/80 group">
              <CardContent className="p-0">
                <div className="p-5 flex flex-col h-full">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary text-xl font-bold">
                        {member.fullName.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-bold text-lg leading-tight">{member.fullName}</h3>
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
                          onSelect={() => handleDelete(member.id, member.fullName)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                        <DropdownMenuItem className="cursor-pointer text-primary focus:text-primary" onSelect={() => openReminder(member)}>
                          <Sparkles className="mr-2 h-4 w-4" /> AI Reminder
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="space-y-3 flex-1">
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Phone className="h-4 w-4 mr-2 text-primary" />
                      {member.phoneNumber}
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <ShieldCheck className="h-4 w-4 mr-2 text-primary" />
                      Plan: {member.membershipPlanId} Month{Number(member.membershipPlanId) > 1 ? 's' : ''}
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4 mr-2 text-primary" />
                      Ends: {format(parseISO(member.endDate), 'MMM dd, yyyy')}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/5 flex items-center justify-between">
                    <div className="text-sm">
                      <span className="text-muted-foreground">Paid: </span>
                      <span className="font-bold">${member.feesAmount}</span>
                    </div>
                    {member.status === 'Expired' ? (
                      <div className="flex gap-2">
                        <Button size="sm" variant="ghost" className="text-xs h-8 text-destructive hover:bg-destructive/10" onClick={() => handleDelete(member.id, member.fullName)}>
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
