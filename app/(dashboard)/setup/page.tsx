"use client"

import { useState } from "react"
import { useAppStore } from "@/lib/store"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { List, Tags, CreditCard, Mail, Plus, X, Pencil, Trash2 } from "lucide-react"

export default function SetupPage() {
  const { setup, updateSetup } = useAppStore()

  // Package Dialog State
  const [isPackageDialogOpen, setIsPackageDialogOpen] = useState(false)
  const [editingPackageIndex, setEditingPackageIndex] = useState<number | null>(null)
  const [pkgName, setPkgName] = useState("")
  const [pkgPrice, setPkgPrice] = useState("")
  const [pkgDeposit, setPkgDeposit] = useState("")

  const openPackageDialog = (index: number | null = null) => {
    if (index !== null) {
      const pkg = setup.packages[index]
      setPkgName(pkg.name)
      setPkgPrice(pkg.default_price.toString())
      setPkgDeposit((pkg.deposit_percentage * 100).toString())
      setEditingPackageIndex(index)
    } else {
      setPkgName("")
      setPkgPrice("")
      setPkgDeposit("")
      setEditingPackageIndex(null)
    }
    setIsPackageDialogOpen(true)
  }

  const savePackage = () => {
    const newPkg = {
      name: pkgName,
      default_price: parseFloat(pkgPrice) || 0,
      deposit_percentage: (parseFloat(pkgDeposit) || 0) / 100
    }

    let newPackages = [...setup.packages]
    if (editingPackageIndex !== null) {
      newPackages[editingPackageIndex] = newPkg
    } else {
      newPackages.push(newPkg)
    }

    updateSetup({ packages: newPackages })
    setIsPackageDialogOpen(false)
  }

  const deletePackage = (index: number) => {
    const newPackages = setup.packages.filter((_, i) => i !== index)
    updateSetup({ packages: newPackages })
  }

  // Generic Status Add/Remove
  const addStatus = (key: keyof typeof setup, value: string) => {
    if (!value.trim()) return
    const currentList = setup[key] as string[]
    if (!currentList.includes(value.trim())) {
      updateSetup({ [key]: [...currentList, value.trim()] })
    }
  }

  const removeStatus = (key: keyof typeof setup, value: string) => {
    const currentList = setup[key] as string[]
    updateSetup({ [key]: currentList.filter(s => s !== value) })
  }

  const StatusEditor = ({ title, setupKey }: { title: string, setupKey: keyof typeof setup }) => {
    const [newValue, setNewValue] = useState("")
    const items = setup[setupKey] as string[]

    return (
      <div>
        <h4 className="text-sm font-medium text-stone-900 mb-2">{title}</h4>
        <div className="flex flex-wrap gap-2 mb-3">
          {items.map(status => (
            <Badge key={status} variant="secondary" className="bg-stone-100 text-stone-700 flex items-center gap-1 pr-1">
              {status}
              <button 
                onClick={() => removeStatus(setupKey, status)}
                className="hover:bg-stone-200 rounded-full p-0.5 transition-colors"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
        <div className="flex gap-2">
          <Input 
            size={1}
            className="h-8 text-sm" 
            placeholder={`Add new ${title.toLowerCase()}`} 
            value={newValue}
            onChange={(e) => setNewValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addStatus(setupKey, newValue)
                setNewValue("")
              }
            }}
          />
          <Button 
            size="sm" 
            variant="secondary"
            onClick={() => {
              addStatus(setupKey, newValue)
              setNewValue("")
            }}
          >
            Add
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-6 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight font-serif text-stone-900">Lists & Setup</h2>
          <p className="text-stone-500">Configure system defaults and dropdown lists.</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Packages */}
        <Card className="shadow-sm border-stone-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="space-y-1">
              <CardTitle className="text-lg font-serif flex items-center gap-2">
                <List className="h-5 w-5 text-stone-700" />
                Packages & Pricing
              </CardTitle>
              <CardDescription>Default packages available for bookings.</CardDescription>
            </div>
            <Button size="sm" onClick={() => openPackageDialog(null)}>
              <Plus className="h-4 w-4 mr-1" /> Add
            </Button>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="space-y-4">
              {setup.packages.map((pkg, i) => (
                <div key={i} className="flex items-center justify-between border-b border-stone-100 pb-3 last:border-0 group">
                  <div>
                    <span className="font-medium text-stone-900 block">{pkg.name}</span>
                    <span className="text-xs text-stone-500">Deposit: {pkg.deposit_percentage * 100}%</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-stone-600">${pkg.default_price.toLocaleString()}</span>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openPackageDialog(i)}>
                        <Pencil className="h-4 w-4 text-stone-500" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-red-600" onClick={() => deletePackage(i)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Statuses */}
        <Card className="shadow-sm border-stone-200">
          <CardHeader>
            <CardTitle className="text-lg font-serif flex items-center gap-2">
              <Tags className="h-5 w-5 text-stone-700" />
              System Statuses
            </CardTitle>
            <CardDescription>Allowed status values across modules.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <StatusEditor title="Booking Statuses" setupKey="allowed_statuses" />
              <StatusEditor title="Lead Statuses" setupKey="allowed_lead_statuses" />
            </div>
          </CardContent>
        </Card>

        {/* Financial Settings */}
        <Card className="shadow-sm border-stone-200">
          <CardHeader>
            <CardTitle className="text-lg font-serif flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-stone-700" />
              Financial Defaults
            </CardTitle>
            <CardDescription>Global financial settings.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <StatusEditor title="Payment Statuses" setupKey="allowed_payment_statuses" />
            </div>
          </CardContent>
        </Card>

        {/* City Options */}
        <Card className="shadow-sm border-stone-200">
          <CardHeader>
            <CardTitle className="text-lg font-serif flex items-center gap-2">
              <Tags className="h-5 w-5 text-stone-700" />
              City Options
            </CardTitle>
            <CardDescription>Allowed city/state values.</CardDescription>
          </CardHeader>
          <CardContent>
            <StatusEditor title="City Options" setupKey="city_options" />
          </CardContent>
        </Card>

        {/* Lead Sources */}
        <Card className="shadow-sm border-stone-200">
          <CardHeader>
            <CardTitle className="text-lg font-serif flex items-center gap-2">
              <Tags className="h-5 w-5 text-stone-700" />
              Lead Sources
            </CardTitle>
            <CardDescription>Allowed lead source values.</CardDescription>
          </CardHeader>
          <CardContent>
            <StatusEditor title="Lead Sources" setupKey="lead_source_options" />
          </CardContent>
        </Card>

        {/* Email Types */}
        <Card className="shadow-sm border-stone-200">
          <CardHeader>
            <CardTitle className="text-lg font-serif flex items-center gap-2">
              <Mail className="h-5 w-5 text-stone-700" />
              Email Campaign Types
            </CardTitle>
            <CardDescription>Categorization for outreach logs.</CardDescription>
          </CardHeader>
          <CardContent>
            <StatusEditor title="Email Types" setupKey="allowed_email_types" />
          </CardContent>
        </Card>
      </div>

      <Dialog open={isPackageDialogOpen} onOpenChange={setIsPackageDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingPackageIndex !== null ? 'Edit Package' : 'Add Package'}</DialogTitle>
            <DialogDescription>
              Configure the package details and default pricing.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Package Name</Label>
              <Input 
                id="name" 
                value={pkgName} 
                onChange={(e) => setPkgName(e.target.value)} 
                placeholder="e.g. Platinum Wedding"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="price">Default Price ($)</Label>
                <Input 
                  id="price" 
                  type="number" 
                  value={pkgPrice} 
                  onChange={(e) => setPkgPrice(e.target.value)} 
                  placeholder="0.00"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="deposit">Deposit Percentage (%)</Label>
                <Input 
                  id="deposit" 
                  type="number" 
                  value={pkgDeposit} 
                  onChange={(e) => setPkgDeposit(e.target.value)} 
                  placeholder="50"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPackageDialogOpen(false)}>Cancel</Button>
            <Button onClick={savePackage}>Save Package</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
