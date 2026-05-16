'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'

export function SalesCharts({ data }: { data: any[] }) {
  if (!data || data.length === 0) {
    return (
      <div className="w-full h-64 flex items-center justify-center text-gray-500 border border-white/10 rounded-xl">
        No sales data available. Upload an Excel file to see charts.
      </div>
    )
  }

  // Aggregate revenue by Rep
  const revenueByRep = data.reduce((acc, curr) => {
    acc[curr.sales_rep_name] = (acc[curr.sales_rep_name] || 0) + Number(curr.revenue);
    return acc;
  }, {} as Record<string, number>);

  const repData = Object.entries(revenueByRep)
    .map(([name, revenue]) => ({ name, revenue }))
    .sort((a, b) => (b.revenue as number) - (a.revenue as number))
    .slice(0, 5); // Top 5

  // Aggregate by Month for Trend
  const revenueByMonth = data.reduce((acc, curr) => {
    // curr.month is YYYY-MM-DD
    const month = curr.month.substring(0, 7); // YYYY-MM
    acc[month] = (acc[month] || 0) + Number(curr.revenue);
    return acc;
  }, {} as Record<string, number>);

  const trendData = Object.entries(revenueByMonth)
    .map(([month, revenue]) => ({ month, revenue }))
    .sort((a, b) => a.month.localeCompare(b.month));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Top 5 Reps */}
        <div className="glass-panel p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Top 5 Sales Reps</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={repData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" horizontal={false} />
                <XAxis type="number" stroke="#888" />
                <YAxis dataKey="name" type="category" width={100} stroke="#888" tick={{ fill: '#ccc' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '8px' }}
                  itemStyle={{ color: '#ec4899' }}
                  formatter={(value: any) => [`$${Number(value || 0).toFixed(2)}`, 'Revenue']}
                />
                <Bar dataKey="revenue" fill="#ec4899" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue Trend */}
        <div className="glass-panel p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Monthly Revenue Trend</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                <XAxis dataKey="month" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '8px' }}
                  itemStyle={{ color: '#3b82f6' }}
                  formatter={(value: any) => [`$${Number(value || 0).toFixed(2)}`, 'Revenue']}
                />
                <Line type="monotone" dataKey="revenue" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4, fill: '#8b5cf6' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  )
}
