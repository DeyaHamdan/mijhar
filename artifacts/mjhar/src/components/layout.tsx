import { Link, useLocation } from "wouter";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  
  return (
    <div className="min-h-screen bg-background font-sans text-foreground flex flex-col">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="font-arabic text-2xl font-bold text-primary tracking-tight">مجهر</span>
            <span className="text-xl font-bold font-serif tracking-tight text-foreground">Mjhar</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/dashboard" className={`text-sm font-medium transition-colors hover:text-primary ${location === '/dashboard' ? 'text-primary' : 'text-muted-foreground'}`}>Dashboard</Link>
            <Link href="/newsletter" className={`text-sm font-medium transition-colors hover:text-primary ${location === '/newsletter' ? 'text-primary' : 'text-muted-foreground'}`}>Newsletter</Link>
            <Link href="/admin" className={`text-sm font-medium transition-colors hover:text-primary ${location === '/admin' ? 'text-primary' : 'text-muted-foreground'}`}>Admin</Link>
            <Link href="/signup" className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium hover:bg-primary/90 transition-colors">Join Brief</Link>
          </nav>
        </div>
      </header>
      <main className="flex-1 flex flex-col">
        {children}
      </main>
      <footer className="border-t border-border bg-card py-12 mt-auto">
        <div className="container mx-auto px-4 text-center">
          <p className="font-arabic text-xl font-bold text-primary mb-2">من الخبر إلى الفرصة</p>
          <p className="text-muted-foreground font-serif italic">From news to opportunity.</p>
        </div>
      </footer>
    </div>
  );
}
