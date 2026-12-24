import { useState } from "react";
import { Link } from "wouter";
import { Layout } from "@/components/layout";
import { 
  useListItems, 
  useGetClosingSoonItems,
  useGetRecommendedItems,
  getListItemsQueryKey,
  getGetClosingSoonItemsQueryKey,
  getGetRecommendedItemsQueryKey,
  ListItemsCategory, 
  ListItemsLocationType, 
  ListItemsSuitableFor, 
  ListItemsJordanRelevance,
  GetRecommendedItemsSuitableFor
} from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Check, Clock, Sparkles } from "lucide-react";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

const CATEGORIES = ["all", ...Object.values(ListItemsCategory)] as const;

const getLocationColor = (type: string) => {
  switch(type) {
    case "jordan": return "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800";
    case "online": return "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800";
    case "mena": return "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-800";
    case "global": return "bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";
    default: return "bg-secondary text-secondary-foreground";
  }
};

export default function DashboardPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [locationType, setLocationType] = useState<string>("all");
  const [suitableFor, setSuitableFor] = useState<string>("all");
  const [jordanRelevance, setJordanRelevance] = useState<string>("all");

  const queryParams = {
    search: search || undefined,
    category: category !== "all" ? (category as ListItemsCategory) : undefined,
    locationType: locationType !== "all" ? (locationType as ListItemsLocationType) : undefined,
    suitableFor: suitableFor !== "all" ? (suitableFor as ListItemsSuitableFor) : undefined,
    jordanRelevance: jordanRelevance !== "all" ? (jordanRelevance as ListItemsJordanRelevance) : undefined,
  };

  const { data, isLoading, isError } = useListItems(queryParams, {
    query: {
      queryKey: getListItemsQueryKey(queryParams),
    }
  });

  const { data: closingSoonData, isLoading: isLoadingClosing } = useGetClosingSoonItems({ limit: 6 }, {
    query: {
      queryKey: getGetClosingSoonItemsQueryKey({ limit: 6 })
    }
  });

  const recommendedParams = {
    suitableFor: suitableFor !== "all" ? (suitableFor as GetRecommendedItemsSuitableFor) : undefined,
    limit: 6
  };

  const { data: recommendedData, isLoading: isLoadingRecommended } = useGetRecommendedItems(recommendedParams, {
    query: {
      queryKey: getGetRecommendedItemsQueryKey(recommendedParams),
      enabled: suitableFor !== "all"
    }
  });

  const ItemCard = ({ item }: { item: any }) => (
    <Link href={`/opportunities/${item.id}`} className="block h-full outline-none">
      <Card className="h-full flex flex-col overflow-hidden hover:border-primary/50 transition-all hover:shadow-md group cursor-pointer">
        <CardHeader className="bg-muted/30 pb-4 border-b border-border">
          <div className="flex justify-between items-start gap-2 mb-3 flex-wrap">
            <div className="flex gap-2 flex-wrap">
              <Badge variant="outline" className="capitalize bg-background text-primary border-primary/20">
                {item.category.replace("_", " ")}
              </Badge>
              <Badge variant="outline" className={`capitalize ${getLocationColor(item.locationType)}`}>
                {item.locationType}
                {item.city && ` • ${item.city}`}
              </Badge>
            </div>
            <div className="flex flex-col items-end gap-1">
              {item.deadline && (
                <span className="text-[10px] font-bold text-destructive bg-destructive/10 px-2 py-0.5 rounded flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Due: {new Date(item.deadline).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>
          <CardTitle className="text-xl leading-tight group-hover:text-primary transition-colors">
            {item.title}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 pt-6 flex flex-col gap-4">
          <p className="text-muted-foreground text-sm flex-1 line-clamp-3">{item.summary}</p>
          
          <div className="flex flex-wrap gap-y-2 justify-between items-center text-sm mt-auto pt-4 border-t border-border">
            <div>
              <span className="font-semibold text-foreground mr-2">For:</span>
              <span className="text-muted-foreground capitalize">{item.suitableFor.replace("_", " ")}</span>
            </div>
            {item.availableForJordanians && (
              <div className="flex items-center text-green-600 dark:text-green-500 font-medium text-xs">
                <Check className="w-3 h-3 mr-1" /> Available for Jordanians
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-serif font-bold text-foreground mb-2">Discovery Feed</h1>
            <p className="text-muted-foreground font-arabic text-lg">أحدث الفرص والأخبار</p>
          </div>
          
          <div className="w-full md:w-auto flex-1 max-w-md">
            <Input 
              type="search" 
              placeholder="Search opportunities, tools, news..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-card shadow-sm"
            />
          </div>
        </div>

        {/* Closing Soon Section */}
        <div className="mb-12">
          <div className="flex items-center gap-2 mb-6">
            <Clock className="text-destructive w-5 h-5" />
            <h2 className="text-2xl font-serif font-bold text-foreground">Closing Soon</h2>
          </div>
          {isLoadingClosing ? (
            <div className="flex gap-4 overflow-hidden">
              {[1, 2, 3].map(i => (
                <div key={i} className="min-w-[300px] w-[300px]">
                  <Skeleton className="h-[250px] w-full rounded-xl" />
                </div>
              ))}
            </div>
          ) : closingSoonData?.items && closingSoonData.items.length > 0 ? (
            <ScrollArea className="w-full whitespace-nowrap pb-4">
              <div className="flex w-max gap-4">
                {closingSoonData.items.map(item => (
                  <div key={item.id} className="w-[350px]">
                    <ItemCard item={item} />
                  </div>
                ))}
              </div>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          ) : (
             <div className="text-center py-8 bg-card/50 rounded-xl border border-border border-dashed">
                <p className="text-muted-foreground">No upcoming deadlines.</p>
             </div>
          )}
        </div>

        {/* Recommended Section */}
        {suitableFor !== "all" && (
          <div className="mb-12">
            <div className="flex items-center gap-2 mb-6">
              <Sparkles className="text-primary w-5 h-5" />
              <h2 className="text-2xl font-serif font-bold text-foreground">Recommended For You</h2>
            </div>
            {isLoadingRecommended ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-[250px] w-full rounded-xl" />)}
              </div>
            ) : recommendedData?.items && recommendedData.items.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recommendedData.items.map(item => (
                  <ItemCard key={item.id} item={item} />
                ))}
              </div>
            ) : (
               <div className="text-center py-8 bg-card/50 rounded-xl border border-border border-dashed">
                  <p className="text-muted-foreground">No specific recommendations found for this audience.</p>
               </div>
            )}
          </div>
        )}

        <div className="mb-8 mt-16 border-t border-border pt-12">
          <h2 className="text-2xl font-serif font-bold text-foreground mb-6">All Opportunities</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div>
              <label className="text-sm font-medium mb-1 block text-muted-foreground">Location</label>
              <Select value={locationType} onValueChange={setLocationType}>
                <SelectTrigger className="bg-card">
                  <SelectValue placeholder="All Locations" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Locations</SelectItem>
                  {Object.values(ListItemsLocationType).map((loc) => (
                    <SelectItem key={loc} value={loc} className="capitalize">{loc}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block text-muted-foreground">Audience</label>
              <Select value={suitableFor} onValueChange={setSuitableFor}>
                <SelectTrigger className="bg-card">
                  <SelectValue placeholder="All Audiences" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Audiences</SelectItem>
                  {Object.values(ListItemsSuitableFor).map((aud) => (
                    <SelectItem key={aud} value={aud} className="capitalize">{aud.replace("_", " ")}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block text-muted-foreground">Jordan Relevance</label>
              <Select value={jordanRelevance} onValueChange={setJordanRelevance}>
                <SelectTrigger className="bg-card">
                  <SelectValue placeholder="Any Relevance" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any Relevance</SelectItem>
                  {Object.values(ListItemsJordanRelevance).map((rel) => (
                    <SelectItem key={rel} value={rel} className="capitalize">{rel}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Tabs defaultValue="all" value={category} onValueChange={setCategory} className="mb-8">
            <TabsList className="w-full justify-start overflow-x-auto bg-transparent border-b border-border h-auto p-0 rounded-none hide-scrollbar">
              {CATEGORIES.map((cat) => (
                <TabsTrigger 
                  key={cat} 
                  value={cat}
                  className="capitalize rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-2"
                >
                  {cat.replace("_", " ")}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          {isError ? (
            <div className="text-center py-24 bg-card rounded-xl border border-border">
              <p className="text-xl text-destructive font-serif">Failed to load. Try again.</p>
            </div>
          ) : isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1,2,3,4,5,6].map((i) => (
                <Card key={i} className="flex flex-col">
                  <CardHeader>
                    <Skeleton className="h-4 w-20 mb-2" />
                    <Skeleton className="h-6 w-full" />
                  </CardHeader>
                  <CardContent className="flex-1">
                    <Skeleton className="h-20 w-full mb-4" />
                    <Skeleton className="h-4 w-32" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : data?.items.length === 0 ? (
            <div className="text-center py-24 bg-card/50 rounded-xl border border-border border-dashed">
              <h3 className="text-2xl font-serif font-bold text-foreground mb-3">No results found</h3>
              <p className="text-muted-foreground mb-6">Try adjusting your filters or search terms.</p>
              <Button variant="outline" onClick={() => {
                setSearch("");
                setCategory("all");
                setLocationType("all");
                setSuitableFor("all");
                setJordanRelevance("all");
              }}>Clear Filters</Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data?.items.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
