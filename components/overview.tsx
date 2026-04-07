"use client"

import { useAppStore } from "@/lib/store"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"

export function Overview() {
  const { bookings } = useAppStore()

  // Aggregate bookings by month for the current year
  const currentYear = new Date().getFullYear()
  
  const monthlyData = Array.from({ length: 12 }, (_, i) => {
    const month = new Date(currentYear, i, 1).toLocaleString('default', { month: 'short' })
    return { name: month, total: 0 }
  })

  bookings.forEach(booking => {
    const bookingDate = new Date(booking.created_at)
    if (bookingDate.getFullYear() === currentYear) {
      const monthIndex = bookingDate.getMonth()
      monthlyData[monthIndex].total += booking.package_price
    }
  })

  return (
    <ResponsiveContainer width="100%" height={350}>
      <BarChart data={monthlyData}>
        <XAxis
          dataKey="name"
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
          cursor={{fill: 'transparent'}}
          contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
          formatter={(value: any) => [`$${Number(value).toLocaleString()}`, 'Revenue']}
        />
        <Bar
          dataKey="total"
          fill="currentColor"
          radius={[4, 4, 0, 0]}
          className="fill-stone-800"
        />
      </BarChart>
    </ResponsiveContainer>
  )
}
