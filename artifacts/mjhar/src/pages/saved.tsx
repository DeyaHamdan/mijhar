import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Layout } from "@/components/layout";
import { useGetItem, getGetItemQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function SavedOpportunityCard({ id, onUnsave }: { id: number, onUnsave: (id: number) => void }) {
  const { data: item, isLoading, isError } = useGetItem(id, {
    query: {
      enabled: !!id,
      queryKey: getGetItemQueryKey(id)
    }
  });

  if (isLoading) {
    return (
      <Card className="flex flex-col">
        <CardHeader>
          <Skeleton className="h-4 w-20 mb-2" />
          <Skeleton className="h-6 w-full" />
        </CardHeader>
        <CardContent className="flex-1">
          <Skeleton className="h-20 w-full mb-4" />
        </CardContent>
      </Card>
    );
  }

  if (isError || !item) return null;

  return (
    <Card className="flex flex-col overflow-hidden hover:border-primary/50 transition-colors group">
      <CardHeader className="bg-muted/30 pb-4 border-b border-border">
        <div className="flex justify-between items-start gap-2 mb-3">
          <Badge variant="outline" className="capitalize bg-background text-primary border-primary/20">
            {item.category.replace("_", " ")}
          </Badge>
          <Button variant="ghost" size="sm" onClick={() => onUnsave(id)} className="h-8 text-xs text-muted-foreground hover:text-destructive">
            Unsave
          </Button>
        </div>
        <CardTitle className="text-xl leading-tight group-hover:text-primary transition-colors">
          <Link href={`/opportunities/${item.id}`}>{item.title}</Link>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 pt-6">
        <p className="text-muted-foreground text-sm line-clamp-3">{item.summary}</p>
      </CardContent>
      <CardFooter className="pt-0 pb-6 px-6 flex gap-2">
        <Button asChild className="w-full" variant="outline">
          <Link href={`/opportunities/${item.id}`}>View Details</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

export default function SavedPage() {
  const [savedIds, setSavedIds] = useState<number[]>([]);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("mjhar_saved") || "[]");
    setSavedIds(saved);
  }, []);

  const handleUnsave = (id: number) => {
    const newSaved = savedIds.filter(savedId => savedId !== id);
    localStorage.setItem("mjhar_saved", JSON.stringify(newSaved));
    setSavedIds(newSaved);
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-4xl font-serif font-bold text-foreground mb-2">Saved Opportunities</h1>
          <p className="text-muted-foreground text-lg">Your personal collection of bookmarked items.</p>
        </div>

        {savedIds.length === 0 ? (
          <div className="text-center py-24 bg-card rounded-xl border border-border">
            <h2 className="text-2xl font-serif font-bold mb-4">No saved opportunities</h2>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              You haven't saved any opportunities yet. Browse the dashboard to discover hackathons, internships, and tools.
            </p>
            <Button asChild size="lg">
              <Link href="/dashboard">Explore Dashboard</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-500">
            {savedIds.map(id => (
              <SavedOpportunityCard key={id} id={id} onUnsave={handleUnsave} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
