import Nav from "@/components/Nav"
import Sidebar from "@/components/Sidebar"
import { SanityLive } from "@/sanity/lib/live"
import { Analytics } from "@vercel/analytics/next"

export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <>
      <div className="min-h-screen flex flex-col lg:h-screen lg:overflow-hidden">
        <Nav />
        <div className="flex flex-1 flex-col lg:flex-row lg:min-h-0">
          <Sidebar />
          <main className="flex flex-1 flex-col lg:min-h-0 lg:overflow-y-auto">
            {children}
            <footer className="mt-auto border-t border-hairline">
              <div className="mx-auto w-full max-w-3xl px-6 py-6 text-xs text-muted lg:max-w-4xl lg:px-10 xl:max-w-5xl xl:px-16">
                <a href="https://www.linkedin.com/in/parsa-pilevar-41351b28a" target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                  Site by Parsa Pilevar
                </a>
              </div>
            </footer>
          </main>
        </div>
      </div>
      <SanityLive />
      <Analytics />
    </>
  )
}
