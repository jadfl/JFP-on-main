import type {Metadata} from 'next';
import './globals.css';
import { Inter, Cormorant_Garamond } from "next/font/google";
import { cn } from "@/lib/utils";
import { AppProvider } from '@/lib/store';
import { ErrorBoundary } from '@/components/ErrorBoundary';

const inter = Inter({subsets:['latin'],variable:'--font-sans'});
const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-serif',
});

export const metadata: Metadata = {
  title: 'JFP Weddings | Studio Management',
  description: 'Studio management dashboard for JFP Weddings',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={cn("font-sans", inter.variable, cormorant.variable)}>
      <body className="bg-[#fcfbf9] text-stone-900 antialiased" suppressHydrationWarning>
        <ErrorBoundary>
          <AppProvider>
            {children}
          </AppProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
