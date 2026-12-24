import { Layout } from "@/components/layout";
import { 
  useCreateItem, 
  useUpdateItem,
  useDeleteItem, 
  useListItems, 
  getListItemsQueryKey, 
  ListItemsCategory, 
  ListItemsLocationType, 
  ListItemsJordanRelevance,
  ListItemsSuitableFor,
  ListItemsStatus
} from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Trash2, Edit } from "lucide-react";
import { useState } from "react";

const itemSchema = z.object({
  title: z.string().min(1, "Required"),
  category: z.enum([
    "news", "competition", "conference", "hackathon", 
    "internship", "ai_tool", "grant", "scholarship", "learning"
  ]),
  summary: z.string().min(1, "Required"),
  organizer: z.string().optional().nullable(),
  deadline: z.string().optional().nullable(),
  suitableFor: z.enum(["university_students", "beginners", "advanced"]),
  sourceLink: z.string().url("Must be a valid URL"),
  whyItMatters: z.string().min(1, "Required"),
  locationType: z.enum(["jordan", "online", "mena", "global"]),
  city: z.string().optional().nullable(),
  availableForJordanians: z.boolean(),
  jordanRelevance: z.enum(["high", "medium", "low"]),
  eligibility: z.string().optional().nullable(),
  tags: z.string().optional().nullable(),
  status: z.enum(["draft", "published", "expired"]),
  verified: z.boolean(),
});

export default function AdminPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createItem = useCreateItem();
  const updateItem = useUpdateItem();
  const deleteItem = useDeleteItem();
  
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const { data: itemsData, isLoading } = useListItems({ status: undefined }, {
    query: { queryKey: getListItemsQueryKey({ status: undefined }) }
  });

  const form = useForm<z.infer<typeof itemSchema>>({
    resolver: zodResolver(itemSchema),
    defaultValues: {
      title: "",
      category: "news",
      summary: "",
      organizer: "",
      deadline: "",
      suitableFor: "university_students",
      sourceLink: "",
      whyItMatters: "",
      locationType: "jordan",
      city: "",
      availableForJordanians: true,
      jordanRelevance: "high",
      eligibility: "",
      tags: "",
      status: "published",
      verified: false,
    },
  });

  const locationType = form.watch("locationType");

  function onSubmit(values: z.infer<typeof itemSchema>) {
    const data = {
      ...values,
      organizer: values.organizer || null,
      deadline: values.deadline || null,
      city: values.locationType === "jordan" ? (values.city || null) : null,
      eligibility: values.eligibility || null,
      tags: values.tags ? values.tags.split(",").map(t => t.trim()).filter(Boolean) : [],
    };
    
    if (editingId) {
      updateItem.mutate({ id: editingId, data }, {
        onSuccess: () => {
          toast({ title: "Item updated successfully" });
          form.reset();
          setEditingId(null);
          queryClient.invalidateQueries({ queryKey: getListItemsQueryKey() });
        },
        onError: (err) => {
          toast({ 
            title: "Failed to update", 
            description: (err as any).error?.error || "Unknown error",
            variant: "destructive"
          });
        }
      });
    } else {
      createItem.mutate({ data }, {
        onSuccess: () => {
          toast({ title: "Item created successfully" });
          form.reset();
          queryClient.invalidateQueries({ queryKey: getListItemsQueryKey() });
        },
        onError: (err) => {
          toast({ 
            title: "Failed to create", 
            description: (err as any).error?.error || "Unknown error",
            variant: "destructive"
          });
        }
      });
    }
  }

  function handleEdit(item: any) {
    setEditingId(item.id);
    form.reset({
      title: item.title,
      category: item.category as any,
      summary: item.summary,
      organizer: item.organizer || "",
      deadline: item.deadline ? new Date(item.deadline).toISOString().split('T')[0] : "",
      suitableFor: item.suitableFor as any,
      sourceLink: item.sourceLink,
      whyItMatters: item.whyItMatters,
      locationType: item.locationType as any,
      city: item.city || "",
      availableForJordanians: item.availableForJordanians,
      jordanRelevance: item.jordanRelevance as any,
      eligibility: item.eligibility || "",
      tags: item.tags ? item.tags.join(", ") : "",
      status: item.status as any,
      verified: item.verified,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleCancelEdit() {
    setEditingId(null);
    form.reset();
  }

  function handleDelete(id: number) {
    if (confirm("Are you sure you want to delete this item?")) {
      deleteItem.mutate({ id }, {
        onSuccess: () => {
          toast({ title: "Item deleted" });
          queryClient.invalidateQueries({ queryKey: getListItemsQueryKey() });
        }
      });
    }
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-7xl">
        <h1 className="text-3xl font-serif font-bold mb-8">Curation Desk</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Form */}
          <div className="lg:col-span-4">
            <div className="bg-card p-6 rounded-xl border border-border sticky top-24 max-h-[85vh] overflow-y-auto custom-scrollbar">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">{editingId ? "Edit Item" : "Add New Item"}</h2>
                {editingId && (
                  <Button variant="ghost" size="sm" onClick={handleCancelEdit}>Cancel</Button>
                )}
              </div>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Title</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger><SelectValue /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Object.values(ListItemsCategory).map(cat => (
                                <SelectItem key={cat} value={cat}>{cat.replace("_", " ")}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="locationType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Location</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger><SelectValue /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Object.values(ListItemsLocationType).map(loc => (
                                <SelectItem key={loc} value={loc} className="capitalize">{loc}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {locationType === "jordan" && (
                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>City (Optional)</FormLabel>
                          <FormControl><Input placeholder="e.g. Amman" {...field} value={field.value || ""} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="jordanRelevance"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Jordan Relevance</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger><SelectValue /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Object.values(ListItemsJordanRelevance).map(rel => (
                                <SelectItem key={rel} value={rel} className="capitalize">{rel}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="suitableFor"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Suitable For</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger><SelectValue /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Object.values(ListItemsSuitableFor).map(aud => (
                                <SelectItem key={aud} value={aud} className="capitalize">{aud.replace("_", " ")}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="status"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Status</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger><SelectValue /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Object.values(ListItemsStatus).map(st => (
                                <SelectItem key={st} value={st} className="capitalize">{st}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="organizer"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Organizer</FormLabel>
                          <FormControl><Input placeholder="Optional" {...field} value={field.value || ""} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="flex gap-6 border p-3 rounded-md">
                    <FormField
                      control={form.control}
                      name="availableForJordanians"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                          <FormControl>
                            <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                          <FormLabel className="font-normal text-xs">For Jordanians</FormLabel>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="verified"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                          <FormControl>
                            <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                          <FormLabel className="font-normal text-xs">Verified</FormLabel>
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="summary"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Summary</FormLabel>
                        <FormControl><Textarea className="resize-none" rows={3} {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="eligibility"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Eligibility (Optional)</FormLabel>
                        <FormControl><Textarea className="resize-none" rows={2} placeholder="Requirements..." {...field} value={field.value || ""} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="whyItMatters"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Why it matters for students in Jordan</FormLabel>
                        <FormControl><Textarea className="resize-none" rows={2} {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="tags"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tags (Comma separated)</FormLabel>
                        <FormControl><Input placeholder="AI, Cloud, Startup" {...field} value={field.value || ""} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="sourceLink"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Source URL</FormLabel>
                        <FormControl><Input type="url" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="deadline"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Deadline (Optional)</FormLabel>
                        <FormControl><Input type="date" {...field} value={field.value || ""} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button type="submit" className="w-full" disabled={createItem.isPending || updateItem.isPending}>
                    {editingId 
                      ? (updateItem.isPending ? "Updating..." : "Update Item") 
                      : (createItem.isPending ? "Saving..." : "Publish Item")
                    }
                  </Button>
                </form>
              </Form>
            </div>
          </div>

          {/* List */}
          <div className="lg:col-span-8">
            <h2 className="text-xl font-bold mb-6">Manage Items</h2>
            <div className="bg-card rounded-xl border border-border overflow-hidden shadow-sm">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-8">Loading...</TableCell></TableRow>
                  ) : itemsData?.items.length === 0 ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-8">No items found</TableCell></TableRow>
                  ) : (
                    itemsData?.items.map(item => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium max-w-[250px] truncate" title={item.title}>
                          <div className="flex items-center gap-2">
                            {item.title}
                            {item.verified && <span className="w-2 h-2 rounded-full bg-emerald-500" title="Verified"></span>}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={`capitalize ${
                            item.status === 'published' ? 'bg-green-100 text-green-800' : 
                            item.status === 'draft' ? 'bg-slate-100 text-slate-800' : 
                            'bg-red-100 text-red-800'
                          }`}>
                            {item.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="capitalize text-sm">{item.category.replace("_", " ")}</span>
                        </TableCell>
                        <TableCell>
                          <span className="capitalize text-sm">{item.locationType}</span>
                        </TableCell>
                        <TableCell className="text-right whitespace-nowrap">
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => handleEdit(item)}
                            className="mr-1"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => handleDelete(item.id)}
                            disabled={deleteItem.isPending && deleteItem.variables?.id === item.id}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
