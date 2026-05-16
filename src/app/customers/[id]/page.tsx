"use client";

import { generateMockCustomers, getEngagementTimeline } from "@/lib/mockData";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AlertCircle, ArrowLeft, Mail, MousePointerClick, TrendingDown } from "lucide-react";
import Link from "next/link";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { notFound } from "next/navigation";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function CustomerProfile() {
  const params = useParams();
  const id = params?.id as string;
  
  const [customer, setCustomer] = useState<any>(null);
  const [timeline, setTimeline] = useState<any[]>([]);

  useEffect(() => {
    const customers = generateMockCustomers();
    const found = customers.find(c => c.id === id);
    if (found) {
      setCustomer(found);
      setTimeline(getEngagementTimeline());
    }
  }, [id]);

  if (!customer) {
    return <div className="p-8 text-center">Loading or not found...</div>;
  }

  return (
    <div className="flex bg-gray-50/50 min-h-screen">
      <main className="flex-1 p-6 max-w-7xl mx-auto">
        {/* Navigation */}
        <div className="mb-6">
          <Link href="/" className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
          </Link>
        </div>

        {/* Top Header Section */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
          <div className="flex items-center space-x-6">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-gray-900">{customer.name}</h1>
              <p className="text-lg text-gray-500 font-medium mt-1">{customer.company} · {customer.plan} Plan</p>
            </div>
          </div>
          
          <div className="flex gap-4">
             <Card className="bg-red-50 border-red-200 shadow-sm">
                <CardContent className="p-4 flex items-center space-x-4">
                  <div className="bg-white p-3 rounded-full shadow-sm">
                     <AlertCircle className="h-6 w-6 text-red-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-red-900 uppercase tracking-wider">Churn Risk</p>
                    <p className="text-3xl font-bold text-red-700 leading-none">{customer.churnProbability}%</p>
                  </div>
                </CardContent>
             </Card>
          </div>
        </div>

        {/* Warning Banner */}
        {customer.churnProbability > 70 && (
          <div className="bg-red-600 text-white p-4 rounded-lg shadow-sm flex items-start space-x-3 mb-6">
            <AlertCircle className="h-6 w-6 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="font-semibold text-lg">High Churn Warning Signal Detected</h3>
              <p className="opacity-90 mt-1">{customer.recentBehavior}</p>
            </div>
          </div>
        )}

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Activity Drop-off</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <TrendingDown className="h-5 w-5 text-red-500" />
                <span className="text-2xl font-bold text-gray-900">14 Days</span>
              </div>
              <p className="text-sm text-gray-500 mt-1">Since last significant action</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Notification Engagement</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <MousePointerClick className="h-5 w-5 text-orange-500" />
                <span className="text-2xl font-bold text-gray-900">{customer.notificationClickRate}%</span>
              </div>
              <p className="text-sm text-gray-500 mt-1">Click rate (avg is 35%)</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Email Open Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <Mail className="h-5 w-5 text-orange-500" />
                <span className="text-2xl font-bold text-gray-900">{customer.emailOpenRate}%</span>
              </div>
              <p className="text-sm text-gray-500 mt-1">Has stopped reading updates</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts & AI Insights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="col-span-2 shadow-sm">
            <CardHeader>
              <CardTitle>Usage Timeline (Last 30 Days)</CardTitle>
              <CardDescription>Visualizing the drop-off in feature engagement</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={timeline} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis 
                    dataKey="date" 
                    tick={{fontSize: 12, fill: '#6b7280'}} 
                    tickFormatter={(value) => value.split('-').slice(1).join('/')}
                    tickMargin={10}
                  />
                  <YAxis tick={{fontSize: 12, fill: '#6b7280'}} axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Line type="monotone" dataKey="usage" stroke="#4f46e5" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          
          <Card className="bg-indigo-900 text-white shadow-sm border-none">
            <CardHeader>
              <CardTitle className="text-indigo-100 flex items-center gap-2">
                <div className="h-2 w-2 bg-green-400 rounded-full animate-pulse" />
                AI Copilot Recommended Action
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-indigo-200 text-sm leading-relaxed">
                  Based on similar enterprise patterns, John requires immediate high-touch intervention to re-engage. Automated emails will likely be ignored.
                </p>
                <div className="p-3 bg-indigo-800/50 rounded-md border border-indigo-700 text-sm mt-4">
                  <span className="font-semibold block mb-1 text-white">Suggested Action:</span>
                  Trigger an automated Slack alert to the assigned Customer Success Manager (Sarah) to schedule a rapid onboarding check-in call. Offer free setup assistance.
                </div>
                <button className="w-full bg-white text-indigo-900 font-semibold py-2 px-4 rounded-md mt-4 hover:bg-indigo-50 transition-colors shadow-sm">
                  Execute Intervention
                </button>
              </div>
            </CardContent>
          </Card>
        </div>

      </main>
    </div>
  );
}