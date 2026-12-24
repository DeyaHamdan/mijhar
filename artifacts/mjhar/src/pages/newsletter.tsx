import { Layout } from "@/components/layout";
import { useGetFeaturedItems, useSubscribeNewsletter } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { CheckCircle } from "lucide-react";

const subscribeSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  name: z.string().optional()
});

export default function NewsletterPage() {
  const { data, isLoading } = useGetFeaturedItems();
  const subscribe = useSubscribeNewsletter();
  const { toast } = useToast();
  const [isSubscribed, setIsSubscribed] = useState(false);

  const form = useForm<z.infer<typeof subscribeSchema>>({
    resolver: zodResolver(subscribeSchema),
    defaultValues: {
      email: "",
      name: ""
    }
  });

  const onSubmit = (values: z.infer<typeof subscribeSchema>) => {
    subscribe.mutate({ data: { email: values.email, name: values.name || null } }, {
      onSuccess: () => {
        setIsSubscribed(true);
        toast({
          title: "Successfully subscribed!",
          description: "You're subscribed! Check your inbox for the first brief."
        });
      },
      onError: (err) => {
        toast({
          title: "Subscription failed",
          description: (err as any).error?.error || "You might already be subscribed.",
          variant: "destructive"
        });
      }
    });
  };

  const today = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
  });

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-3xl">
        
        {/* Subscribe Section */}
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-8 mb-12 text-center animate-in fade-in slide-in-from-top-4 duration-500">
          <h1 className="text-3xl font-serif font-bold mb-4">Mjhar Jordan Tech Brief</h1>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
            Get the most important tech news, resources, and opportunities for Jordanian students delivered directly to your inbox every week.
          </p>
          
          {isSubscribed ? (
            <div className="flex flex-col items-center p-6 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
              <CheckCircle className="w-12 h-12 text-green-500 mb-3" />
              <h3 className="text-xl font-bold text-green-800 dark:text-green-300">You're subscribed!</h3>
              <p className="text-green-700 dark:text-green-400 mt-2">Check your inbox for the next brief.</p>
            </div>
          ) : (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="max-w-md mx-auto space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem className="text-left">
                        <FormLabel>Name (Optional)</FormLabel>
                        <FormControl><Input placeholder="Tariq" className="bg-background" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem className="text-left">
                        <FormLabel>Email Address</FormLabel>
                        <FormControl><Input type="email" placeholder="tariq@university.edu" className="bg-background" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <Button type="submit" size="lg" className="w-full" disabled={subscribe.isPending}>
                  {subscribe.isPending ? "Subscribing..." : "Subscribe to Tech Brief"}
                </Button>
              </form>
            </Form>
          )}
        </div>

        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-2xl font-serif font-bold text-foreground">Newsletter Preview</h2>
          <span className="text-sm font-medium px-3 py-1 bg-secondary text-secondary-foreground rounded-full">Sample</span>
        </div>

        {/* Email Canvas */}
        <div className="bg-white text-slate-900 rounded-lg shadow-xl overflow-hidden border border-slate-200 p-8 md:p-12 animate-in fade-in duration-700">
          
          {/* Header */}
          <div className="text-center border-b border-slate-200 pb-8 mb-8">
            <h2 className="font-arabic text-4xl font-bold text-slate-900 mb-2">موجز مجهر التقني في الأردن</h2>
            <h2 className="font-serif text-3xl font-bold text-slate-900 mb-4 tracking-tight">Mjhar Jordan Tech Brief</h2>
            <p className="text-slate-500 uppercase tracking-widest text-sm font-semibold">{today}</p>
          </div>

          <div className="mb-8">
            <p className="text-lg font-serif italic text-slate-700 leading-relaxed">
              Good morning! Here is your curated selection of the most important tech news, resources, and opportunities for Jordanian students today.
            </p>
          </div>

          {isLoading ? (
            <div className="space-y-8">
              <Skeleton className="h-40 w-full bg-slate-100" />
              <Skeleton className="h-40 w-full bg-slate-100" />
              <Skeleton className="h-40 w-full bg-slate-100" />
            </div>
          ) : (
            <div className="space-y-12">
              
              {/* Top Jordan Opportunity */}
              {data?.topJordanOpportunity && (
                <section>
                  <h3 className="text-xl font-bold border-l-4 border-emerald-600 pl-4 py-1 mb-6 uppercase tracking-wider text-slate-900">Top Jordan Opportunity</h3>
                  <div className="space-y-6">
                    <div className="pb-6 border-b border-slate-100 last:border-0 last:pb-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="bg-emerald-100 text-emerald-800 text-xs px-2 py-1 rounded font-bold uppercase">
                          {data.topJordanOpportunity.category.replace("_", " ")}
                        </span>
                        {data.topJordanOpportunity.city && (
                          <span className="text-xs text-slate-600 font-medium">📍 {data.topJordanOpportunity.city}</span>
                        )}
                      </div>
                      <h4 className="text-lg font-bold mb-2 text-slate-900">
                        <a href={data.topJordanOpportunity.sourceLink} className="hover:underline text-slate-900">{data.topJordanOpportunity.title}</a>
                      </h4>
                      <p className="text-slate-600 mb-3">{data.topJordanOpportunity.summary}</p>
                      <div className="bg-slate-50 p-4 rounded border border-slate-100">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Why it matters</p>
                        <p className="text-slate-800 italic font-serif">{data.topJordanOpportunity.whyItMatters}</p>
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* Best Online Opportunity */}
              {data?.topOnlineOpportunity && (
                <section>
                  <h3 className="text-xl font-bold border-l-4 border-blue-600 pl-4 py-1 mb-6 uppercase tracking-wider text-slate-900">Best Online Opportunity</h3>
                  <div className="space-y-6">
                    <div className="pb-6 border-b border-slate-100 last:border-0 last:pb-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded font-bold uppercase">
                          {data.topOnlineOpportunity.category.replace("_", " ")}
                        </span>
                      </div>
                      <h4 className="text-lg font-bold mb-2 text-slate-900">
                        <a href={data.topOnlineOpportunity.sourceLink} className="hover:underline text-slate-900">{data.topOnlineOpportunity.title}</a>
                      </h4>
                      <p className="text-slate-600 mb-3">{data.topOnlineOpportunity.summary}</p>
                    </div>
                  </div>
                </section>
              )}

              {/* Competition & Hackathon Pick */}
              {data?.topCompetitionOrHackathon && (
                <section>
                  <h3 className="text-xl font-bold border-l-4 border-orange-600 pl-4 py-1 mb-6 uppercase tracking-wider text-slate-900">Competition & Hackathon Pick</h3>
                  <div className="space-y-6">
                    <div className="pb-6 border-b border-slate-100 last:border-0 last:pb-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded font-bold uppercase">
                          {data.topCompetitionOrHackathon.category.replace("_", " ")}
                        </span>
                      </div>
                      <h4 className="text-lg font-bold mb-2 text-slate-900">
                        <a href={data.topCompetitionOrHackathon.sourceLink} className="hover:underline text-slate-900">{data.topCompetitionOrHackathon.title}</a>
                      </h4>
                      <p className="text-slate-600 mb-3">{data.topCompetitionOrHackathon.summary}</p>
                    </div>
                  </div>
                </section>
              )}

              {/* AI Tool of the Day */}
              {data?.aiToolOfDay && (
                <section>
                  <h3 className="text-xl font-bold border-l-4 border-indigo-600 pl-4 py-1 mb-6 uppercase tracking-wider text-slate-900">AI Tool of the Day</h3>
                  <Card className="bg-indigo-50/50 border-indigo-100 rounded-none shadow-none">
                    <CardContent className="p-6">
                      <h4 className="text-xl font-bold mb-2 text-indigo-900">
                        <a href={data.aiToolOfDay.sourceLink} className="hover:underline">{data.aiToolOfDay.title}</a>
                      </h4>
                      <p className="text-slate-700 mb-4">{data.aiToolOfDay.summary}</p>
                      <p className="text-indigo-800 italic font-serif">{data.aiToolOfDay.whyItMatters}</p>
                    </CardContent>
                  </Card>
                </section>
              )}

              {/* Skill of the Day */}
              {data?.skillOfDay && (
                <section>
                  <h3 className="text-xl font-bold border-l-4 border-yellow-600 pl-4 py-1 mb-6 uppercase tracking-wider text-slate-900">Skill of the Day</h3>
                  <div className="bg-yellow-50 p-6 rounded border border-yellow-100">
                    <p className="text-yellow-900 font-medium">{data.skillOfDay}</p>
                  </div>
                </section>
              )}

              {/* Deadline Reminders */}
              {data?.deadlineReminders && data.deadlineReminders.length > 0 && (
                <section>
                  <h3 className="text-xl font-bold border-l-4 border-red-600 pl-4 py-1 mb-6 uppercase tracking-wider text-slate-900">Deadline Reminders</h3>
                  <ul className="space-y-3">
                    {data.deadlineReminders.map(item => (
                      <li key={item.id} className="flex items-start gap-3">
                        <span className="text-red-600 font-bold whitespace-nowrap">
                          {item.deadline && new Date(item.deadline).toLocaleDateString()}
                        </span>
                        <a href={item.sourceLink} className="text-slate-700 hover:text-slate-900 hover:underline">
                          {item.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

            </div>
          )}

          {/* Footer */}
          <div className="mt-16 pt-8 border-t border-slate-200 text-center">
            <p className="font-arabic text-xl font-bold text-slate-900 mb-2">مجهر — من الخبر إلى الفرصة</p>
            <p className="text-slate-500 font-serif italic mb-6">Mjhar — From news to opportunity.</p>
            <p className="text-xs text-slate-400">
              You're receiving this because you signed up for the Mjhar Jordan Tech Brief.<br/>
              <a href="#" className="underline">Unsubscribe</a> | <a href="#" className="underline">View in browser</a>
            </p>
          </div>

        </div>
      </div>
    </Layout>
  );
}
