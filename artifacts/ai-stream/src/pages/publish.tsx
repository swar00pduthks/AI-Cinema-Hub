import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { 
  useCreateContent, 
  useListGenres, 
  useGetContent, 
  useUpdateContent,
  useGenerateContentMetadata,
  useGenerateContentImage,
  GeneratedMetadata,
} from "@workspace/api-client-react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Clapperboard, Loader2, Sparkles, Image as ImageIcon, CheckCircle2 } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const formSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters."),
  description: z.string().min(10, "Description must be at least 10 characters."),
  type: z.enum(["movie", "series", "news"]),
  genre: z.string().min(2, "Genre is required."),
  thumbnailUrl: z.string().min(1, "Thumbnail is required"),
  bannerUrl: z.string().min(1, "Banner is required"),
  videoUrl: z.string().optional().or(z.literal('')),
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
  
  const generateMetadata = useGenerateContentMetadata();
  const generateImage = useGenerateContentImage();

  const { data: editData, isLoading: isLoadingEdit } = useGetContent(editId || 0, {
    query: { enabled: !!editId }
  });

  const [aiPrompt, setAiPrompt] = useState("");
  const [aiType, setAiType] = useState<"movie" | "series" | "news">("movie");
  const [generatedMetadata, setGeneratedMetadata] = useState<GeneratedMetadata | null>(null);
  
  const [thumbnailB64, setThumbnailB64] = useState<string | null>(null);
  const [bannerB64, setBannerB64] = useState<string | null>(null);
  const [isGeneratingThumb, setIsGeneratingThumb] = useState(false);
  const [isGeneratingBanner, setIsGeneratingBanner] = useState(false);
  
  const [submitSuccess, setSubmitSuccess] = useState(false);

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

  const handleGenerateMetadata = () => {
    if (!aiPrompt.trim()) {
      toast({ title: "Prompt required", description: "Please enter a description for your content idea." });
      return;
    }

    generateMetadata.mutate({ data: { prompt: aiPrompt, type: aiType } }, {
      onSuccess: (data) => {
        setGeneratedMetadata(data);
        form.reset({
          title: data.title,
          description: data.description,
          type: aiType,
          genre: data.genre,
          thumbnailUrl: "", // Need to generate images separately
          bannerUrl: "",
          videoUrl: "",
          releaseYear: new Date().getFullYear(),
          rating: data.rating,
          duration: aiType === "series" ? 0 : 120,
          aiModel: data.aiModel,
          tags: data.tags ? data.tags.join(", ") : "",
          isFeatured: false,
          isTrending: false,
        });
        toast({ title: "Metadata generated", description: "You can now edit the generated fields or generate images." });
      },
      onError: () => {
        toast({ variant: "destructive", title: "Generation failed", description: "Failed to generate metadata." });
      }
    });
  };

  const handleGenerateThumbnail = () => {
    if (!generatedMetadata?.thumbnailPrompt) return;
    setIsGeneratingThumb(true);
    generateImage.mutate({ data: { prompt: generatedMetadata.thumbnailPrompt, size: "1024x1024" } }, {
      onSuccess: (data) => {
        setThumbnailB64(data.b64_json);
        const dataUrl = `data:image/png;base64,${data.b64_json}`;
        form.setValue("thumbnailUrl", dataUrl);
        setIsGeneratingThumb(false);
      },
      onError: () => {
        toast({ variant: "destructive", title: "Image generation failed", description: "Could not generate thumbnail." });
        setIsGeneratingThumb(false);
      }
    });
  };

  const handleGenerateBanner = () => {
    if (!generatedMetadata?.bannerPrompt) return;
    setIsGeneratingBanner(true);
    generateImage.mutate({ data: { prompt: generatedMetadata.bannerPrompt, size: "1024x1024" } }, {
      onSuccess: (data) => {
        setBannerB64(data.b64_json);
        const dataUrl = `data:image/png;base64,${data.b64_json}`;
        form.setValue("bannerUrl", dataUrl);
        setIsGeneratingBanner(false);
      },
      onError: () => {
        toast({ variant: "destructive", title: "Image generation failed", description: "Could not generate banner." });
        setIsGeneratingBanner(false);
      }
    });
  };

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
          setLocation(`/admin`);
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
          setSubmitSuccess(true);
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

  if (submitSuccess) {
    return (
      <div className="container mx-auto px-4 py-24 max-w-2xl text-center">
        <div className="bg-card/50 border border-border/50 rounded-2xl p-12 backdrop-blur-sm shadow-xl flex flex-col items-center">
          <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mb-6">
            <CheckCircle2 className="w-10 h-10 text-green-500" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">Submission Successful</h2>
          <p className="text-muted-foreground text-lg mb-8">
            Your content has been submitted and is currently pending admin review. It will appear on the platform once approved.
          </p>
          <div className="flex gap-4">
            <Button onClick={() => setLocation("/admin")} variant="outline" className="border-border/50 text-white">
              Go to Admin Dashboard
            </Button>
            <Button onClick={() => {
              setSubmitSuccess(false);
              form.reset();
              setGeneratedMetadata(null);
              setAiPrompt("");
              setThumbnailB64(null);
              setBannerB64(null);
            }} className="bg-primary text-primary-foreground hover:bg-primary/90">
              Submit Another
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (editId && isLoadingEdit) {
    return <div className="container mx-auto px-4 py-24 text-center text-muted-foreground flex justify-center items-center"><Loader2 className="mr-2 animate-spin" /> Loading content details...</div>;
  }

  const renderFormFields = () => (
    <div className="space-y-8">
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
              <Select onValueChange={field.onChange} value={field.value}>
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
              <Select onValueChange={field.onChange} value={field.value}>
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
                  <SelectItem value="Thriller">Thriller</SelectItem>
                  <SelectItem value="Comedy">Comedy</SelectItem>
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
              {thumbnailB64 && (
                <div className="mt-2 w-full max-w-[200px] aspect-video bg-muted rounded overflow-hidden">
                  <img src={`data:image/png;base64,${thumbnailB64}`} alt="Thumbnail" className="w-full h-full object-cover" />
                </div>
              )}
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
              {bannerB64 && (
                <div className="mt-2 w-full max-w-[200px] aspect-[21/9] bg-muted rounded overflow-hidden">
                  <img src={`data:image/png;base64,${bannerB64}`} alt="Banner" className="w-full h-full object-cover" />
                </div>
              )}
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
            {editId ? "Updating..." : "Submitting for review..."}
          </>
        ) : (
          editId ? "Update Content" : "Submit for Review"
        )}
      </Button>
      {!editId && (
        <p className="text-center text-sm text-muted-foreground mt-2">
          Your content will be reviewed by an admin before being published to the platform.
        </p>
      )}
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold font-serif tracking-tight text-white mb-2 flex items-center gap-3">
          <Clapperboard className="h-8 w-8 text-primary" />
          {editId ? "Edit AI Content" : "Create & Publish AI Content"}
        </h1>
        <p className="text-muted-foreground text-lg">
          {editId 
            ? "Update metadata and availability for this content." 
            : "Use AI to magically generate a complete movie, series, or news show, or manually enter the details."}
        </p>
      </div>

      {editId ? (
        <Card className="bg-card/50 border-border/50 backdrop-blur-sm shadow-xl">
          <CardHeader>
            <CardTitle>Content Details</CardTitle>
            <CardDescription>Update the metadata for this content.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                {renderFormFields()}
              </form>
            </Form>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="ai-generate" className="space-y-6">
          <TabsList className="bg-card/50 border border-border/50 h-14 p-1 w-full max-w-md mx-auto grid grid-cols-2">
            <TabsTrigger value="ai-generate" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-base h-11 flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> AI Generate
            </TabsTrigger>
            <TabsTrigger value="manual" className="text-base h-11">
              Manual Entry
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="ai-generate" className="m-0 space-y-6">
            <Card className="bg-card/50 border-border/50 backdrop-blur-sm shadow-xl">
              <CardHeader className="border-b border-border/50 pb-6 mb-6">
                <CardTitle className="text-2xl flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-primary" />
                  AI Content Creator
                </CardTitle>
                <CardDescription className="text-base">
                  Describe your idea, and we'll craft the perfect metadata, synopsis, and visuals.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                {!generatedMetadata ? (
                  <div className="space-y-6">
                    <div className="space-y-3">
                      <label className="text-lg font-medium text-white">1. Describe your AI-generated content idea</label>
                      <Textarea 
                        placeholder="A cyberpunk detective searching for a rogue AI in a neon-drenched futuristic Tokyo, uncovering a conspiracy that threatens both humans and machines..." 
                        className="bg-background/50 min-h-[150px] resize-y text-lg p-4" 
                        value={aiPrompt}
                        onChange={(e) => setAiPrompt(e.target.value)}
                      />
                    </div>
                    
                    <div className="space-y-3">
                      <label className="text-lg font-medium text-white">2. Content Type</label>
                      <RadioGroup defaultValue="movie" value={aiType} onValueChange={(val) => setAiType(val as any)} className="flex gap-4">
                        <div className="flex items-center space-x-2 bg-background/50 border border-border/50 rounded-md px-4 py-3 cursor-pointer hover:bg-muted/20">
                          <RadioGroupItem value="movie" id="r-movie" />
                          <label htmlFor="r-movie" className="cursor-pointer font-medium text-white">Movie</label>
                        </div>
                        <div className="flex items-center space-x-2 bg-background/50 border border-border/50 rounded-md px-4 py-3 cursor-pointer hover:bg-muted/20">
                          <RadioGroupItem value="series" id="r-series" />
                          <label htmlFor="r-series" className="cursor-pointer font-medium text-white">Series</label>
                        </div>
                        <div className="flex items-center space-x-2 bg-background/50 border border-border/50 rounded-md px-4 py-3 cursor-pointer hover:bg-muted/20">
                          <RadioGroupItem value="news" id="r-news" />
                          <label htmlFor="r-news" className="cursor-pointer font-medium text-white">News Show</label>
                        </div>
                      </RadioGroup>
                    </div>

                    <Button 
                      size="lg" 
                      onClick={handleGenerateMetadata} 
                      disabled={generateMetadata.isPending || !aiPrompt.trim()}
                      className="w-full text-lg h-14 bg-secondary text-secondary-foreground hover:bg-secondary/90"
                    >
                      {generateMetadata.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                          AI is crafting your content...
                        </>
                      ) : (
                        <>
                          <Sparkles className="mr-2 h-5 w-5" />
                          Generate Metadata
                        </>
                      )}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="p-4 bg-primary/10 border border-primary/20 rounded-lg flex items-start gap-4">
                      <Sparkles className="w-6 h-6 text-primary mt-1 flex-shrink-0" />
                      <div>
                        <h4 className="text-lg font-medium text-white mb-1">Metadata Generated!</h4>
                        <p className="text-primary/80">We've crafted the details below. Review and edit them as needed, then generate the visuals to complete your content.</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-border/50">
                      <div className="md:col-span-2 space-y-4">
                        <h4 className="text-lg font-medium text-white flex items-center gap-2">
                          <ImageIcon className="w-5 h-5 text-muted-foreground" />
                          Visual Assets
                        </h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="bg-background/50 border border-border/50 rounded-lg p-4 flex flex-col items-center justify-center gap-4 text-center">
                            {thumbnailB64 ? (
                              <div className="w-full aspect-video rounded-md overflow-hidden border border-border/50 relative group">
                                <img src={`data:image/png;base64,${thumbnailB64}`} alt="Generated Thumbnail" className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                  <Button size="sm" variant="secondary" onClick={handleGenerateThumbnail} disabled={isGeneratingThumb}>
                                    Regenerate
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <div className="w-full aspect-video bg-muted/30 rounded-md border border-dashed border-border/50 flex flex-col items-center justify-center p-4">
                                <p className="text-sm text-muted-foreground mb-4 line-clamp-3 italic">"{generatedMetadata.thumbnailPrompt}"</p>
                                <Button onClick={handleGenerateThumbnail} disabled={isGeneratingThumb} variant="secondary">
                                  {isGeneratingThumb ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</> : "Generate Thumbnail"}
                                </Button>
                              </div>
                            )}
                          </div>

                          <div className="bg-background/50 border border-border/50 rounded-lg p-4 flex flex-col items-center justify-center gap-4 text-center">
                            {bannerB64 ? (
                              <div className="w-full aspect-[21/9] rounded-md overflow-hidden border border-border/50 relative group">
                                <img src={`data:image/png;base64,${bannerB64}`} alt="Generated Banner" className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                  <Button size="sm" variant="secondary" onClick={handleGenerateBanner} disabled={isGeneratingBanner}>
                                    Regenerate
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <div className="w-full aspect-[21/9] bg-muted/30 rounded-md border border-dashed border-border/50 flex flex-col items-center justify-center p-4">
                                <p className="text-sm text-muted-foreground mb-4 line-clamp-3 italic">"{generatedMetadata.bannerPrompt}"</p>
                                <Button onClick={handleGenerateBanner} disabled={isGeneratingBanner} variant="secondary">
                                  {isGeneratingBanner ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</> : "Generate Banner"}
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-6 border-t border-border/50">
                      <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)}>
                          {renderFormFields()}
                        </form>
                      </Form>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="manual" className="m-0 space-y-6">
            <Card className="bg-card/50 border-border/50 backdrop-blur-sm shadow-xl">
              <CardHeader>
                <CardTitle>Manual Content Entry</CardTitle>
                <CardDescription>Fill in all details manually to publish content to the platform.</CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)}>
                    {renderFormFields()}
                  </form>
                </Form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
