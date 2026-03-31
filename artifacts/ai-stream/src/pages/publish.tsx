import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCreateContent, useListGenres, useGetContent, useUpdateContent } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Clapperboard, Loader2 } from "lucide-react";

const formSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters."),
  description: z.string().min(10, "Description must be at least 10 characters."),
  type: z.enum(["movie", "series", "news"]),
  genre: z.string().min(2, "Genre is required."),
  thumbnailUrl: z.string().url("Must be a valid URL."),
  bannerUrl: z.string().url("Must be a valid URL."),
  videoUrl: z.string().url("Must be a valid URL.").optional().or(z.literal('')),
  releaseYear: z.coerce.number().min(2020).max(2100),
  rating: z.string(),
  duration: z.coerce.number().min(1).optional().or(z.literal('')),
  aiModel: z.string().optional(),
  tags: z.string(), // We'll split this by comma before sending
  isFeatured: z.boolean().default(false),
  isTrending: z.boolean().default(false),
});

export default function Publish() {
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const editIdStr = searchParams.get("edit");
  const editId = editIdStr ? parseInt(editIdStr) : null;

  const { toast } = useToast();
  const { data: genres, isLoading: isLoadingGenres } = useListGenres();
  
  const createContent = useCreateContent();
  const updateContent = useUpdateContent();

  const { data: editData, isLoading: isLoadingEdit } = useGetContent(editId || 0, {
    query: { enabled: !!editId }
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      type: "movie",
      genre: "",
      thumbnailUrl: "",
      bannerUrl: "",
      videoUrl: "",
      releaseYear: new Date().getFullYear(),
      rating: "PG-13",
      duration: 120,
      aiModel: "Veo + Gemini",
      tags: "ai, cinematic",
      isFeatured: false,
      isTrending: false,
    },
  });

  useEffect(() => {
    if (editData) {
      form.reset({
        title: editData.title,
        description: editData.description,
        type: editData.type,
        genre: editData.genre,
        thumbnailUrl: editData.thumbnailUrl,
        bannerUrl: editData.bannerUrl,
        videoUrl: editData.videoUrl || "",
        releaseYear: editData.releaseYear,
        rating: editData.rating,
        duration: editData.duration || 0,
        aiModel: editData.aiModel || "",
        tags: editData.tags ? editData.tags.join(", ") : "",
        isFeatured: editData.isFeatured,
        isTrending: editData.isTrending,
      });
    }
  }, [editData, form]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    // Process tags string to array
    const tagsArray = values.tags 
      ? values.tags.split(",").map(tag => tag.trim()).filter(Boolean) 
      : [];

    const payload = {
      ...values,
      tags: tagsArray,
      duration: values.duration ? Number(values.duration) : undefined,
      videoUrl: values.videoUrl || undefined,
    };

    if (editId) {
      updateContent.mutate({ id: editId, data: payload }, {
        onSuccess: (data) => {
          toast({
            title: "Content updated successfully",
            description: `${data.title} has been updated.`,
          });
          setLocation(`/content/${data.id}`);
        },
        onError: () => {
          toast({
            variant: "destructive",
            title: "Failed to update",
            description: "There was an error updating the content.",
          });
        }
      });
    } else {
      createContent.mutate({ data: payload }, {
        onSuccess: (data) => {
          toast({
            title: "Content published successfully",
            description: `${data.title} is now live on AI Stream.`,
          });
          setLocation(`/content/${data.id}`);
        },
        onError: (error) => {
          toast({
            variant: "destructive",
            title: "Failed to publish",
            description: "There was an error creating the content.",
          });
        }
      });
    }
  }

  if (editId && isLoadingEdit) {
    return <div className="container mx-auto px-4 py-24 text-center">Loading content details...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold font-serif tracking-tight text-white mb-2 flex items-center gap-3">
          <Clapperboard className="h-8 w-8 text-primary" />
          {editId ? "Edit AI Content" : "Publish AI Content"}
        </h1>
        <p className="text-muted-foreground">
          {editId ? "Update metadata and availability for this content." : "Upload and release new AI-generated movies, series, or news broadcasts to the platform."}
        </p>
      </div>

      <Card className="bg-card/50 border-border/50 backdrop-blur-sm shadow-xl">
        <CardHeader>
          <CardTitle>Content Details</CardTitle>
          <CardDescription>All metadata will be displayed to users on the platform.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input placeholder="Neon Genesis: AI Awakening" className="bg-background/50 text-lg py-6" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>Synopsis</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="A gripping tale of..." 
                          className="bg-background/50 min-h-[120px] resize-y" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Content Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-background/50">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="movie">Movie</SelectItem>
                          <SelectItem value="series">Series</SelectItem>
                          <SelectItem value="news">News</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="genre"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Genre</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-background/50">
                            <SelectValue placeholder="Select genre" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {genres?.map((genre) => (
                            <SelectItem key={genre.id} value={genre.name}>{genre.name}</SelectItem>
                          ))}
                          {/* Fallbacks if genres haven't loaded */}
                          <SelectItem value="Sci-Fi">Sci-Fi</SelectItem>
                          <SelectItem value="Action">Action</SelectItem>
                          <SelectItem value="Drama">Drama</SelectItem>
                          <SelectItem value="Documentary">Documentary</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="thumbnailUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Thumbnail Image URL (16:9)</FormLabel>
                      <FormControl>
                        <Input placeholder="https://..." className="bg-background/50" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="bannerUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Hero Banner URL (21:9)</FormLabel>
                      <FormControl>
                        <Input placeholder="https://..." className="bg-background/50" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="releaseYear"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Release Year</FormLabel>
                      <FormControl>
                        <Input type="number" className="bg-background/50" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="duration"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Duration (minutes)</FormLabel>
                      <FormControl>
                        <Input type="number" className="bg-background/50" {...field} />
                      </FormControl>
                      <FormDescription>Leave blank for Series</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="rating"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Age Rating</FormLabel>
                      <FormControl>
                        <Input placeholder="PG-13, R, TV-MA" className="bg-background/50" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="aiModel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Generative Models Used</FormLabel>
                      <FormControl>
                        <Input placeholder="Sora, Veo, Midjourney..." className="bg-background/50" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="tags"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>Tags (comma separated)</FormLabel>
                      <FormControl>
                        <Input placeholder="cyberpunk, dystopia, future" className="bg-background/50" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="p-4 bg-muted/20 border border-border/50 rounded-lg space-y-6">
                <h3 className="font-medium text-white mb-2">Placement Settings</h3>
                
                <FormField
                  control={form.control}
                  name="isFeatured"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border border-border/40 p-4 bg-background/50 shadow-sm">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base text-white">Featured Hero Banner</FormLabel>
                        <FormDescription>
                          Pin this content to the main homepage carousel
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          className="data-[state=checked]:bg-primary"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="isTrending"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border border-border/40 p-4 bg-background/50 shadow-sm">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base text-white">Trending Section</FormLabel>
                        <FormDescription>
                          Force this item into the "Trending Now" row
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          className="data-[state=checked]:bg-primary"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <Button 
                type="submit" 
                size="lg" 
                className="w-full text-lg h-14" 
                disabled={createContent.isPending || updateContent.isPending}
              >
                {createContent.isPending || updateContent.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    {editId ? "Updating..." : "Publishing..."}
                  </>
                ) : (
                  editId ? "Update Content" : "Publish Content"
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
