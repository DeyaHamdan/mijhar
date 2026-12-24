import { Link } from "wouter";
import { Layout } from "@/components/layout";
import { useGetUserCount, useGetNewsletterCount, useGetItemsSummary } from "@workspace/api-client-react";

export default function LandingPage() {
  const { data: userCountData, isLoading: isLoadingUsers } = useGetUserCount();
  const { data: newsletterCountData, isLoading: isLoadingNewsletter } = useGetNewsletterCount();
  const { data: itemsSummaryData, isLoading: isLoadingSummary } = useGetItemsSummary();

  return (
    <Layout>
      <div className="flex-1 flex flex-col items-center justify-center py-20 px-4">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-secondary text-secondary-foreground text-sm font-medium mb-4">
            <span className="w-2 h-2 rounded-full bg-accent mr-2 animate-pulse" />
            Jordan's Tech Opportunity Radar
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold text-foreground font-serif leading-tight">
            The signal in the <br />
            <span className="text-primary italic">tech noise.</span>
          </h1>
          
          <div className="flex flex-col items-center gap-4 mt-6">
            <p className="text-2xl font-arabic text-muted-foreground leading-relaxed">
              مجهر يساعد طلبة الأردن والمهتمين بالتقنية على اكتشاف الفرص والمسابقات والمؤتمرات والتدريبات والأدوات التي يمكنهم الاستفادة منها فعليًا.
            </p>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Mjhar helps students in Jordan discover tech opportunities, competitions, conferences, internships, scholarships, AI tools, and learning resources they can actually benefit from.
            </p>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link 
              href="/dashboard" 
              className="inline-flex h-14 items-center justify-center rounded-md bg-primary px-8 text-lg font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              Explore Opportunities
            </Link>
            <Link 
              href="/newsletter" 
              className="inline-flex h-14 items-center justify-center rounded-md border border-input bg-background px-8 text-lg font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              Join Weekly Brief
            </Link>
          </div>

          <div className="pt-12 grid grid-cols-3 gap-8 border-t border-border mt-12 w-full max-w-2xl mx-auto">
            <div className="flex flex-col items-center">
              <span className="text-3xl font-bold text-foreground">
                {isLoadingSummary ? "-" : itemsSummaryData?.total || 0}
              </span>
              <span className="text-sm text-muted-foreground uppercase tracking-wider mt-1">Opportunities</span>
            </div>
            <div className="flex flex-col items-center border-l border-r border-border">
              <span className="text-3xl font-bold text-foreground">
                {isLoadingNewsletter ? "-" : newsletterCountData?.count || 0}
              </span>
              <span className="text-sm text-muted-foreground uppercase tracking-wider mt-1">Subscribers</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-3xl font-bold text-foreground">
                {isLoadingUsers ? "-" : userCountData?.count || 0}
              </span>
              <span className="text-sm text-muted-foreground uppercase tracking-wider mt-1">Members</span>
            </div>
          </div>
        </div>

        <div className="mt-24 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto w-full">
          {[
            {
              title: "Curated for Jordan",
              desc: "Every opportunity is vetted for relevance to Jordanian students and professionals."
            },
            {
              title: "Updated Daily",
              desc: "New hackathons, internships, and tools added every single day."
            },
            {
              title: "Bilingual",
              desc: "Content available in both Arabic and English for full accessibility."
            },
            {
              title: "100% Free",
              desc: "Open access to all opportunities and weekly briefs."
            }
          ].map((feature, i) => (
            <div key={i} className="p-6 rounded-xl border border-border bg-card hover:border-primary/50 transition-colors">
              <h3 className="text-xl font-bold mb-3 font-serif">{feature.title}</h3>
              <p className="text-muted-foreground leading-relaxed text-sm">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
