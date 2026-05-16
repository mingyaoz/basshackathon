"use client";

import { useState, useMemo } from "react";
import { generateMockCustomers } from "@/lib/mockData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowDownRight, Bell, LayoutDashboard, Search, Settings, Users, Activity, Target, Mail, Building2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Info } from "lucide-react";

export default function Dashboard() {
  const [allCustomers] = useState(() => generateMockCustomers());
  
  // Extract unique clients
  const clients = useMemo(() => {
    const unique = new Map();
    allCustomers.forEach(c => {
      if (!unique.has(c.tenantId)) unique.set(c.tenantId, { id: c.tenantId, name: c.tenantName, type: c.tenantType });
    });
    return Array.from(unique.values());
  }, [allCustomers]);

  const [activeTenant, setActiveTenant] = useState<string>("all");

  const activeClientData = clients.find(c => c.id === activeTenant);

  // Filter customers to active tenant

  const activeCustomers = useMemo(() => {
    return allCustomers.filter(c => c.tenantId === activeTenant);
  }, [allCustomers, activeTenant]);

  const highRiskCustomers = activeCustomers.filter(c => c.riskLevel === 'High').sort((a, b) => b.churnProbability - a.churnProbability);
  
  const [isSending, setIsSending] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [emailSubject, setEmailSubject] = useState("Checking in + Special Offer");
  const [emailBody, setEmailBody] = useState("Hi {{name}},\n\nWe noticed you haven't been as active lately. We know things get busy, so we wanted to offer you 50% off your next 3 months to help you get back on track.\n\nLet us know if you need any help setting things up!");

  const revenueAtRisk = highRiskCustomers.reduce((acc, curr) => {
    return acc + (curr.monthlyPrice || 0);
  }, 0);
  
  const avgChurnRisk = activeCustomers.length > 0 ? Math.round(
    activeCustomers.reduce((acc, curr) => acc + curr.churnProbability, 0) / activeCustomers.length
  ) : 0;

  const handleSendEmails = async () => {
    setIsSending(true);
    try {
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userIds: highRiskCustomers.map(c => c.id),
          subject: emailSubject,
          message: emailBody
        })
      });
      
      const data = await response.json();
      if (data.success) {
        setIsDialogOpen(false);
        toast.success(`Campaign Sent for ${clients.find(c => c.id === activeTenant)?.name}`, {
          description: `Emails dispatched to ${highRiskCustomers.length} high-risk end-users.`
        });
      } else {
        throw new Error(data.error);
      }
    } catch (error) {
      toast.error("Failed to send campaign");
      console.error(error);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <TooltipProvider>
    <div className="flex min-h-screen bg-gray-50/50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r hidden md:block">
        <div className="h-16 flex items-center px-6 border-b">
          <Target className="h-6 w-6 text-indigo-600 mr-2" />
          <span className="font-bold text-xl tracking-tight">RetainAI</span>
        </div>
        <div className="px-6 py-4">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Multi-Tenant Admin</span>
        </div>
        <nav className="px-4 space-y-2">
          <Link href="/" className="flex items-center px-3 py-2 text-sm font-medium rounded-md bg-indigo-50 text-indigo-700">
            <LayoutDashboard className="h-4 w-4 mr-3" />
            All Clients Dashboard
          </Link>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 bg-white border-b flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center bg-gray-100 rounded-md px-3 py-1.5 w-96">
            <Search className="h-4 w-4 text-gray-400" />
            <input 
              type="text" 
              placeholder={`Search end-users in ${clients.find(c => c.id === activeTenant)?.name}...`} 
              className="bg-transparent border-none outline-none ml-2 text-sm w-full"
            />
          </div>
          <div className="flex items-center space-x-4">
            <button className="relative p-2 text-gray-400 hover:text-gray-500">
              <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-red-500 rounded-full"></span>
              <Bell className="h-5 w-5" />
            </button>
            <Avatar className="h-8 w-8">
              <AvatarImage src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin" />
              <AvatarFallback>AD</AvatarFallback>
            </Avatar>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="flex-1 p-6 space-y-6 overflow-y-auto">
          
          <Tabs value={activeTenant} onValueChange={setActiveTenant} className="w-full">
            <div className="flex items-center justify-between mb-6">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">RetainAI Admin</h1>
                  <p className="text-muted-foreground text-sm mt-1">Select a RetainAI Client to view their user risk factors.</p>
                </div>
                <TabsList>
                  <TabsTrigger value="all">All Clients</TabsTrigger>
                  {clients.map(client => (
                    <TabsTrigger key={client.id} value={client.id}>{client.name}</TabsTrigger>
                  ))}
                </TabsList>
            </div>

            <TabsContent value="all" className="space-y-6">
              <div className="flex items-center justify-between bg-white p-4 rounded-lg border shadow-sm">
                <div>
                    <h2 className="font-semibold text-lg">RetainAI Platform Overview</h2>
                    <p className="text-sm text-gray-500">Monitoring {clients.length} clients and {allCustomers.length} total end-users.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {clients.map(client => {
                  const clientCustomers = allCustomers.filter(c => c.tenantId === client.id);
                  const highRisk = clientCustomers.filter(c => c.riskLevel === 'High');
                  const revRisk = highRisk.reduce((acc, curr) => acc + (curr.monthlyPrice || 0), 0);
                  const avgChurn = clientCustomers.length > 0 ? Math.round(clientCustomers.reduce((acc, c) => acc + c.churnProbability, 0) / clientCustomers.length) : 0;
                  
                  return (
                    <Card key={client.id} className="cursor-pointer hover:border-indigo-500 transition-colors" onClick={() => setActiveTenant(client.id)}>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-lg font-bold flex items-center justify-between">
                          {client.name}
                          <Building2 className="h-5 w-5 text-gray-400" />
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4 mt-4">
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-500">Total Users</span>
                            <span className="font-semibold">{clientCustomers.length}</span>
                          </div>
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-500">High Risk</span>
                            <span className="font-semibold text-red-600">{highRisk.length}</span>
                          </div>
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-500">Avg Churn Risk</span>
                            <span className="font-semibold text-orange-600">{avgChurn}%</span>
                          </div>
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-500">Revenue at Risk</span>
                            <span className="font-semibold text-indigo-600">${revRisk.toLocaleString()}</span>
                          </div>
                        </div>
                        <Button variant="outline" className="w-full mt-6" onClick={(e) => { e.stopPropagation(); setActiveTenant(client.id); }}>
                          View Metrics
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>

            {clients.map(client => (
              <TabsContent key={client.id} value={client.id} className="space-y-6">
                
                <div className="flex items-center justify-between bg-white p-4 rounded-lg border shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-indigo-100 text-indigo-700 flex items-center justify-center rounded-lg font-bold">
                            {client.name.substring(0, 1)}
                        </div>
                        <div>
                            <h2 className="font-semibold text-lg">{client.name} Workspace</h2>
                            <p className="text-sm text-gray-500">Analyzing {activeCustomers.length} total end-users on platform.</p>
                        </div>
                    </div>

                    <div className="flex justify-end mt-4">
                      <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={() => setIsDialogOpen(true)}>
                        <Mail className="mr-2 h-4 w-4" />
                        Send Re-engagement Campaign
                      </Button>
                    </div>

                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                      <DialogContent className="sm:max-w-[425px]">
                      <DialogHeader>
                        <DialogTitle>Confirm Automated Campaign</DialogTitle>
                        <DialogDescription>
                          Are you sure you want to dispatch the pre-written automated re-engagement campaign to all {highRiskCustomers.length} high-risk accounts in {client.name}?
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter className="mt-4">
                        <Button variant="outline" onClick={() => setIsDialogOpen(false)} disabled={isSending}>Cancel</Button>
                        <Button onClick={handleSendEmails} disabled={isSending} className="bg-indigo-600 hover:bg-indigo-700">
                          {isSending ? "Sending..." : "Confirm & Send"}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Revenue at Risk</CardTitle>
                      <Target className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">${revenueAtRisk.toLocaleString()}</div>
                      <p className="text-xs text-muted-foreground">For {client.name}</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">High-Risk Users</CardTitle>
                      <Users className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{highRiskCustomers.length}</div>
                      <p className="text-xs text-muted-foreground">Users &gt; 75% churn probability</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <div className="flex items-center space-x-2">
                        <CardTitle className="text-sm font-medium">Average Churn Risk</CardTitle>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="h-4 w-4 text-gray-400" />
                          </TooltipTrigger>
                          <TooltipContent className="max-w-[300px] text-xs">
                            <p className="font-semibold mb-1">Calculated via Risk Regression:</p>
                            <p className="font-mono bg-gray-100 p-1 rounded">(100 - Health Score) + Friction Flags</p>
                            <p className="mt-1">Where friction metrics dynamically boost probability {client.type === 'saas' ? '(Failed Payments +20%, Support Tix +12%, Low Activity +10%)' : '(App Opens < 0.5 +15%, Heavy Paywall frustration +10%)'}</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      <Activity className="h-4 w-4 text-orange-500" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{avgChurnRisk}%</div>
                      <Progress value={avgChurnRisk} className="mt-2 h-2" />
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Predicted Rev Saved</CardTitle>
                      <ArrowDownRight className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">${Math.round(revenueAtRisk * 0.3).toLocaleString()}</div>
                      <p className="text-xs text-muted-foreground">Projected at 30% save rate</p>
                    </CardContent>
                  </Card>
                </div>

                <div className="mt-8">
                  <h2 className="text-lg font-semibold mb-4">Urgent: High-Risk End-Users</h2>
                  <div className="bg-white rounded-md border shadow-sm max-h-[500px] overflow-auto relative">
                    <Table>
                      <TableHeader className="sticky top-0 bg-white z-10 shadow-sm">
                        <TableRow>
                          <TableHead>User / Email</TableHead>
                          <TableHead>License Plan</TableHead>
                          <TableHead>Last Active</TableHead>
                          {client.type === 'saas' ? (
                            <>
                              <TableHead className="text-center">Active Days (30d)</TableHead>
                              <TableHead className="text-center">Failed Pymts</TableHead>
                              <TableHead className="text-center">Support Tix</TableHead>
                            </>
                          ) : (
                            <>
                              <TableHead className="text-center">Opens/Day</TableHead>
                              <TableHead className="text-center">Read-Thru Rate</TableHead>
                              <TableHead className="text-center">CTR</TableHead>
                            </>
                          )}
                          <TableHead className="text-center">
                            <div className="flex items-center justify-center space-x-1">
                              <span>Health Score</span>
                              <Tooltip>
                                <TooltipTrigger>
                                  <Info className="h-4 w-4 text-gray-400" />
                                </TooltipTrigger>
                                <TooltipContent className="max-w-[250px] text-xs font-normal">
                                  <p className="font-semibold mb-1">Engagement Index (0-100)</p>
                                  {client.type === 'saas' ? (
                                    <p>Weighted aggregate of: Activity (40%), Feature Adoption (30%), Onboarding (20%), and NPS (10%).</p>
                                  ) : (
                                    <p>Weighted aggregate of: Daily Opens (30%), Content Read-through (30%), CTR (20%), and Notification Open Rate (20%).</p>
                                  )}
                                </TooltipContent>
                              </Tooltip>
                            </div>
                          </TableHead>
                          <TableHead className="text-right">
                            <div className="flex items-center justify-end space-x-1">
                              <span>Churn Prob.</span>
                              <Tooltip>
                                <TooltipTrigger>
                                  <Info className="h-4 w-4 text-gray-400" />
                                </TooltipTrigger>
                                <TooltipContent className="text-xs font-normal text-left max-w-[250px]">
                                  <p className="font-semibold mb-1">Sigmoid Function Output</p>
                                  <p className="font-mono bg-gray-100 p-1 rounded inline-block mb-1">P = 1 / (1 + e^-z)</p>
                                  <p className="text-[10px] text-muted-foreground">Standardized machine learning logistic regression probability based on recent user behavior flags.</p>
                                </TooltipContent>
                              </Tooltip>
                            </div>
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {highRiskCustomers.map((customer) => (
                          <TableRow key={customer.id} className="hover:bg-gray-50 transition-colors">
                            <TableCell>
                              <div className="flex items-center space-x-3">
                                <div>
                                  <Link href={`/customers/${customer.id}`} className="font-medium text-sm text-indigo-600 hover:underline block leading-none mb-1">
                                    {customer.name}
                                  </Link>
                                  <span className="text-xs text-muted-foreground">{customer.email}</span>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <p className="text-sm font-medium">{customer.plan}</p>
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {formatDistanceToNow(new Date(customer.lastActiveDate), { addSuffix: true })}
                            </TableCell>

                            {client.type === 'saas' ? (
                              <>
                                <TableCell className="text-center font-medium">
                                  {customer.activeDaysLast30 || 0}
                                </TableCell>
                                <TableCell className="text-center text-red-600 font-medium">
                                  {(customer.failedPayments || 0) > 0 ? customer.failedPayments : "-"}
                                </TableCell>
                                <TableCell className="text-center font-medium">
                                  {(customer.supportTickets || 0) > 0 ? customer.supportTickets : "-"}
                                </TableCell>
                              </>
                            ) : (
                              <>
                                <TableCell className="text-center font-medium">
                                  {customer.appOpensPerDay || 0}
                                </TableCell>
                                <TableCell className="text-center font-medium">
                                  {customer.readThroughRate || 0}%
                                </TableCell>
                                <TableCell className="text-center font-medium">
                                  {customer.clickThroughRate || 0}%
                                </TableCell>
                              </>
                            )}
                            
                            <TableCell className="text-center">
                              <Badge variant="outline" className={customer.healthScore < 30 ? "bg-red-50 text-red-700 border-red-200" : "bg-orange-50 text-orange-700 border-orange-200"}>
                                {customer.healthScore} / 100
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <span className="text-sm font-bold text-red-600">{customer.churnProbability}%</span>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>

              </TabsContent>
            ))}
          </Tabs>

        </main>
      </div>
    </div>
    </TooltipProvider>
  );
}
