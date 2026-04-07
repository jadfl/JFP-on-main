"use client"

import { useState } from "react"
import { useAppStore, Expense } from "@/lib/store"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Plus, Download, Search } from "lucide-react"
import { format } from "date-fns"

const EXPENSE_CATEGORIES = [
  "Equipment", "Software", "Marketing", "Travel", "Education",
  "Office Supplies", "Contractor", "Insurance", "Taxes", "Other"
]

export default function AccountingPage() {
  const { expenses, bookings, addExpense } = useAppStore()
  const [searchQuery, setSearchQuery] = useState("")
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false)

  const ledger = [
    ...bookings.map(b => ({
      id: `INC-${b.booking_id}`,
      date: b.created_at,
      description: `Booking: ${b.couple_name}`,
      category: "Income",
      amount: b.package_price,
      type: "income",
      status: b.booking_status === "completed" ? "paid" : "pending",
      linked_booking_id: b.booking_id,
      linked_booking_name: b.couple_name
    })),
    ...expenses.map(e => {
      const linkedBooking = e.linked_booking_id ? bookings.find(b => b.booking_id === e.linked_booking_id) : null;
      return {
        id: e.expense_id,
        date: e.expense_date,
        description: e.expense_name,
        category: e.expense_category,
        amount: e.amount,
        type: "expense",
        status: e.paid_status,
        linked_booking_id: e.linked_booking_id,
        linked_booking_name: linkedBooking ? linkedBooking.couple_name : undefined
      };
    })
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  const filteredLedger = ledger.filter(item =>
    item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.category.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const totalIncome = ledger.filter(i => i.type === "income").reduce((sum, item) => sum + item.amount, 0)
  const totalExpenses = ledger.filter(i => i.type === "expense").reduce((sum, item) => sum + item.amount, 0)
  const netProfit = totalIncome - totalExpenses

  const handleAddExpense = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const linkedBookingId = formData.get('linked_booking_id') as string;
    const newExpense: Expense = {
      expense_id: `EXP-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
      linked_booking_id: linkedBookingId === 'none' ? undefined : (linkedBookingId || undefined),
      expense_category: formData.get('expense_category') as string,
      expense_name: formData.get('expense_name') as string,
      amount: Number(formData.get('amount')),
      expense_date: formData.get('expense_date') as string,
      paid_status: formData.get('paid_status') as 'paid' | 'pending',
      notes: formData.get('notes') as string || '',
    }
    addExpense(newExpense)
    setIsAddExpenseOpen(false)
  }

  const handleExport = () => {
    const headers = ['Date', 'Description', 'Category', 'Type', 'Amount', 'Status']
    const rows = filteredLedger.map(item => [
      format(new Date(item.date), 'yyyy-MM-dd'),
      item.description,
      item.category,
      item.type,
      item.type === 'income' ? item.amount : -item.amount,
      item.status
    ])
    const csv = [headers, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `jfp-ledger-${format(new Date(), 'yyyy-MM-dd')}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight font-serif text-stone-900">Accounting</h2>
          <p className="text-stone-500">Manage your income, expenses, and financial overview.</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" className="border-stone-200 text-stone-700" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" /> Export
          </Button>
          <Dialog open={isAddExpenseOpen} onOpenChange={setIsAddExpenseOpen}>
            <DialogTrigger render={<Button className="bg-stone-900 text-stone-50 hover:bg-stone-800" />}>
              <Plus className="mr-2 h-4 w-4" /> Add Expense
            </DialogTrigger>
            <DialogContent className="sm:max-w-[480px]">
              <DialogHeader>
                <DialogTitle className="font-serif text-2xl">Add Expense</DialogTitle>
                <DialogDescription>Record a new business expense.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddExpense} className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="expense_name">Expense Name</Label>
                  <Input id="expense_name" name="expense_name" placeholder="Adobe Lightroom subscription" required className="bg-yellow-50/50 border-yellow-200" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="expense_category">Category</Label>
                    <Select name="expense_category" defaultValue="Equipment">
                      <SelectTrigger id="expense_category" className="bg-yellow-50/50 border-yellow-200">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {EXPENSE_CATEGORIES.map(cat => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="amount">Amount ($)</Label>
                    <Input id="amount" name="amount" type="number" min="0" step="0.01" placeholder="150.00" required className="bg-yellow-50/50 border-yellow-200" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="expense_date">Date</Label>
                    <Input id="expense_date" name="expense_date" type="date" defaultValue={new Date().toISOString().split('T')[0]} required className="bg-yellow-50/50 border-yellow-200" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="paid_status">Payment Status</Label>
                    <Select name="paid_status" defaultValue="paid">
                      <SelectTrigger id="paid_status">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="paid">Paid</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="linked_booking_id">Linked Booking (optional)</Label>
                  <Select name="linked_booking_id" defaultValue="none">
                    <SelectTrigger id="linked_booking_id" className="bg-blue-50/50 border-blue-200">
                      <SelectValue placeholder="Select a booking" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      {bookings.map(b => (
                        <SelectItem key={b.booking_id} value={b.booking_id}>{b.booking_id} - {b.couple_name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <textarea
                    id="notes"
                    name="notes"
                    className="flex min-h-[60px] w-full rounded-md border border-stone-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-stone-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-950 focus-visible:ring-offset-2"
                    placeholder="Optional notes..."
                  />
                </div>
                <DialogFooter>
                  <Button type="submit" className="bg-stone-900 text-stone-50 hover:bg-stone-800">Save Expense</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
          <div className="flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium text-stone-500">Total Revenue</h3>
          </div>
          <div className="text-2xl font-bold text-stone-900">${totalIncome.toLocaleString()}</div>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
          <div className="flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium text-stone-500">Total Expenses</h3>
          </div>
          <div className="text-2xl font-bold text-stone-900">${totalExpenses.toLocaleString()}</div>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
          <div className="flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium text-stone-500">Net Profit</h3>
          </div>
          <div className="text-2xl font-bold text-emerald-600">${netProfit.toLocaleString()}</div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex flex-1 items-center space-x-2">
          <div className="relative w-64">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-stone-500" />
            <Input
              placeholder="Search ledger..."
              className="pl-8 bg-white border-stone-200"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="rounded-md border border-stone-200 bg-white shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="bg-stone-50/50 hover:bg-stone-50/50 border-b border-stone-200">
              <TableHead className="font-medium text-stone-500">Date</TableHead>
              <TableHead className="font-medium text-stone-500">Description</TableHead>
              <TableHead className="font-medium text-stone-500">Category</TableHead>
              <TableHead className="font-medium text-stone-500 text-right">Amount</TableHead>
              <TableHead className="text-right font-medium text-stone-500">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredLedger.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-stone-500">
                  No transactions found.
                </TableCell>
              </TableRow>
            ) : (
              filteredLedger.map((item) => (
                <TableRow key={item.id} className="hover:bg-stone-50/50 transition-colors">
                  <TableCell className="text-stone-600 whitespace-nowrap">
                    {format(new Date(item.date), 'MMM d, yyyy')}
                  </TableCell>
                  <TableCell className="font-medium text-stone-900">
                    <div className="flex flex-col">
                      <span>{item.description}</span>
                      {item.linked_booking_id && item.type === 'expense' && (
                        <span className="text-xs text-stone-500 font-normal mt-0.5">
                          Linked: {item.linked_booking_id} ({item.linked_booking_name})
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-stone-600">
                    {item.category}
                  </TableCell>
                  <TableCell className={`text-right font-medium ${item.type === 'income' ? 'text-emerald-600' : 'text-stone-900'}`}>
                    {item.type === 'income' ? '+' : '-'}${item.amount.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge
                      variant="secondary"
                      className={
                        item.status === "paid" ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-50" :
                        "bg-amber-50 text-amber-700 hover:bg-amber-50"
                      }
                    >
                      {item.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
