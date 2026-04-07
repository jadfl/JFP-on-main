import { MainNav } from "@/components/main-nav"
import { UserNav } from "@/components/user-nav"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="border-b border-stone-200 bg-white">
        <div className="flex h-16 items-center px-8">
          <div className="flex items-center gap-2 mr-8">
            <span className="font-serif text-2xl font-bold tracking-tight">JFP</span>
            <span className="text-sm font-medium text-stone-500 uppercase tracking-widest mt-1">Studio</span>
          </div>
          <MainNav className="mx-6" />
          <div className="ml-auto flex items-center space-x-4">
            <UserNav />
          </div>
        </div>
      </div>
      <main className="flex-1">
        {children}
      </main>
    </div>
  )
}
