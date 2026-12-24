import { useParams, Link } from "wouter";
import { Layout } from "@/components/layout";
import { useGetItem, getGetItemQueryKey } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, CheckCircle, ExternalLink, Bookmark, BookmarkCheck } from "lucide-react";
import { useState, useEffect } from "react";

const getLocationColor = (type: string) => {
  switch(type) {
    case "jordan": return "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800";
    case "online": return "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800";
    case "mena": return "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-800";
    case "global": return "bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";
    default: return "bg-secondary text-secondary-foreground";
  }
};

const getRelevanceColor = (rel: string) => {
  switch(rel) {
    case "high": return "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800";
    case "medium": return "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-800";
    case "low": return "bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";
    default: return "bg-secondary text-secondary-foreground";
  }
};

export default function OpportunityDetailPage() {
  const params = useParams();
  const id = Number(params.id);
  
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("mjhar_saved") || "[]");
    setIsSaved(saved.includes(id));
  }, [id]);

  const toggleSave = () => {
    const saved = JSON.parse(localStorage.getItem("mjhar_saved") || "[]");
    if (saved.includes(id)) {
      const newSaved = saved.filter((savedId: number) => savedId !== id);
      localStorage.setItem("mjhar_saved", JSON.stringify(newSaved));
      setIsSaved(false);
    } else {
      saved.push(id);
      localStorage.setItem("mjhar_saved", JSON.stringify(saved));
      setIsSaved(true);
    }
  };

  const { data: item, isLoading, isError } = useGetItem(id, {
    query: {
      enabled: !!id,
      queryKey: getGetItemQueryKey(id)
    }
  });

  if (isError) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-24 max-w-4xl text-center">
          <h1 className="text-3xl font-serif font-bold mb-4">Failed to load opportunity.</h1>
          <p className="text-muted-foreground mb-8">The opportunity you are looking for does not exist or has been removed.</p>
          <Button asChild size="lg">
            <Link href="/dashboard">Back to Dashboard</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <Button variant="ghost" asChild className="mb-8 -ml-4 text-muted-foreground hover:text-foreground">
          <Link href="/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
          </Link>
        </Button>

        {isLoading ? (
          <div className="space-y-6">
            <Skeleton className="h-12 w-3/4" />
            <div className="flex gap-2">
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-6 w-24" />
            </div>
            <Skeleton className="h-32 w-full mt-8" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : item ? (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div>
              <div className="flex flex-wrap gap-2 mb-4">
                <Badge variant="outline" className="capitalize text-primary border-primary/20 bg-primary/5">
                  {item.category.replace("_", " ")}
                </Badge>
                <Badge variant="outline" className={`capitalize ${getLocationColor(item.locationType)}`}>
                  {item.locationType}
                </Badge>
                <Badge variant="outline" className={`capitalize ${getRelevanceColor(item.jordanRelevance)}`}>
                  Relevance: {item.jordanRelevance}
                </Badge>
                {item.verified && (
                  <Badge variant="default" className="bg-emerald-500 hover:bg-emerald-600 text-white flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" /> Verified
                  </Badge>
                )}
              </div>
              
              <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground leading-tight mb-4">
                {item.title}
              </h1>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground font-medium">
                {item.organizer && (
                  <div>By <span className="text-foreground">{item.organizer}</span></div>
                )}
                {item.city && (
                  <div className="flex items-center gap-1">
                    <span className="text-foreground">{item.city}</span>
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <span className={item.deadline ? "text-destructive font-bold" : "text-foreground"}>
                    {item.deadline ? `Deadline: ${new Date(item.deadline).toLocaleDateString()}` : "No deadline"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 pt-4 border-t border-border">
              <Button asChild size="lg" className="px-8 font-medium">
                <a href={item.sourceLink} target="_blank" rel="noopener noreferrer">
                  Apply / Learn More <ExternalLink className="ml-2 w-4 h-4" />
                </a>
              </Button>
              <Button 
                variant="outline" 
                size="lg" 
                onClick={toggleSave}
                className={isSaved ? "border-primary text-primary bg-primary/5" : ""}
              >
                {isSaved ? <BookmarkCheck className="mr-2 w-4 h-4" /> : <Bookmark className="mr-2 w-4 h-4" />}
                {isSaved ? "Saved" : "Save Opportunity"}
              </Button>
            </div>

            <div className="prose dark:prose-invert max-w-none mt-8">
              <p className="text-lg leading-relaxed text-foreground/90">
                {item.summary}
              </p>
            </div>

            {item.eligibility && (
              <div className="bg-secondary/30 rounded-xl p-6 border border-border">
                <h3 className="text-lg font-bold mb-2 uppercase tracking-wide text-muted-foreground text-sm">Eligibility Requirements</h3>
                <p className="text-foreground whitespace-pre-line">{item.eligibility}</p>
              </div>
            )}

            <div className="bg-primary/5 rounded-xl p-6 border border-primary/20">
              <h3 className="text-lg font-bold mb-2 text-primary font-serif">Why it matters for students in Jordan</h3>
              <p className="text-foreground/90 italic">{item.whyItMatters}</p>
            </div>

            <div className="flex flex-wrap justify-between items-center gap-4 py-6 border-y border-border">
              <div>
                <span className="text-muted-foreground text-sm uppercase tracking-wide font-bold mr-2">Suitable For:</span>
                <span className="capitalize font-medium">{item.suitableFor.replace("_", " ")}</span>
              </div>
              
              {item.availableForJordanians && (
                <div className="flex items-center text-green-600 dark:text-green-500 font-medium">
                  <CheckCircle className="w-5 h-5 mr-2" /> Available for Jordanians
                </div>
              )}
            </div>

            {item.tags && item.tags.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wide mb-3">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {item.tags.map(tag => (
                    <span key={tag} className="px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </Layout>
  );
}
