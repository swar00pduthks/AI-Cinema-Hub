import { useParams, Link } from "wouter";
import { useState } from "react";
import { useGetContent, useListEpisodes, useListContent, useCreateEpisode } from "@workspace/api-client-react";
import { Play, Plus, ThumbsUp, Share2, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { HorizontalRow } from "@/components/horizontal-row";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { getListEpisodesQueryKey } from "@workspace/api-client-react";

export default function ContentDetail() {
  const params = useParams();
  const id = params.id ? parseInt(params.id) : 0;
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isAddingEpisode, setIsAddingEpisode] = useState(false);

  const [epForm, setEpForm] = useState({
    title: "", description: "", season: 1, episodeNumber: 1, thumbnailUrl: "", videoUrl: "", duration: 45
  });

  const createEpisode = useCreateEpisode();

  const handleAddEpisode = () => {
    createEpisode.mutate({
      data: {
        contentId: id,
        ...epForm
      }
    }, {
      onSuccess: () => {
        toast({ title: "Episode Added" });
        setIsAddingEpisode(false);
        queryClient.invalidateQueries({ queryKey: getListEpisodesQueryKey({ contentId: id }) });
      },
      onError: () => {
        toast({ variant: "destructive", title: "Error adding episode" });
      }
    })
  };

  const { data: content, isLoading, error } = useGetContent(id, { 
    query: { enabled: !!id } 
  });

  const { data: episodes, isLoading: isLoadingEpisodes } = useListEpisodes(
    { contentId: id },
    { query: { enabled: !!id && content?.type === "series" } }
  );

  const { data: related, isLoading: isLoadingRelated } = useListContent(
    { type: content?.type, genre: content?.genre, limit: 10 },
    { query: { enabled: !!content } }
  );

  if (error) {
    return (
      <div className="container mx-auto px-4 py-24">
        <Alert variant="destructive" className="max-w-2xl mx-auto bg-destructive/10 border-destructive/20 text-white">
          <AlertCircle className="h-5 w-5 text-destructive" />
          <AlertTitle className="text-lg">Content not found</AlertTitle>
          <AlertDescription className="text-muted-foreground">
            The content you're looking for doesn't exist or has been removed.
            <div className="mt-4">
              <Link href="/">
                <Button variant="outline" className="border-destructive/30 hover:bg-destructive/20">Return Home</Button>
              </Link>
            </div>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (isLoading || !content) {
    return (
      <div className="w-full">
        <div className="relative w-full h-[60vh] md:h-[80vh] bg-muted/20 animate-pulse">
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent flex items-end pb-12 px-4 md:px-16">
            <div className="max-w-3xl space-y-4 w-full">
              <Skeleton className="h-16 w-3/4" />
              <div className="flex gap-4">
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-6 w-24" />
              </div>
              <Skeleton className="h-24 w-full mt-6" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen pb-20">
      {/* Detail Hero */}
      <div className="relative w-full h-[60vh] md:h-[80vh] overflow-hidden bg-black">
        <div 
          className="absolute inset-0 w-full h-full bg-cover bg-top opacity-60"
          style={{ backgroundImage: `url(${content.bannerUrl || content.thumbnailUrl})` }}
        />
        
        {/* Gradients to blend into background */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-transparent" />
        
        <div className="absolute inset-0 flex items-end pb-12 md:pb-24 px-4 md:px-16 container mx-auto">
          <div className="max-w-3xl space-y-6">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold font-serif tracking-tight text-white drop-shadow-xl">
              {content.title}
            </h1>
            
            <div className="flex flex-wrap items-center gap-3 text-sm md:text-base font-medium text-gray-300">
              <span className="text-green-400 font-bold">{content.rating || 'NR'}</span>
              <span>{content.releaseYear}</span>
              <span>{content.type === "series" ? `${episodes?.length || 0} Episodes` : content.duration ? `${content.duration}m` : ''}</span>
              <span className="px-2 py-0.5 border border-gray-600 rounded text-xs uppercase tracking-wider text-gray-400">
                {content.type}
              </span>
              <span className="text-primary font-mono text-xs uppercase tracking-wider bg-primary/10 px-2 py-1 rounded">
                Model: {content.aiModel || 'GPT-4o + Veo'}
              </span>
            </div>
            
            <p className="text-lg md:text-xl text-gray-200 leading-relaxed drop-shadow-md">
              {content.description}
            </p>
            
            <div className="flex flex-wrap items-center gap-4 pt-4">
              <Button size="lg" className="bg-white text-black hover:bg-white/90 gap-2 h-14 px-8 text-lg font-bold rounded">
                <Play className="h-6 w-6 fill-current" />
                Play Now
              </Button>
              <Button size="icon" variant="outline" className="h-14 w-14 rounded-full border-gray-500 bg-transparent hover:bg-white/10 text-white">
                <Plus className="h-6 w-6" />
              </Button>
              <Button size="icon" variant="outline" className="h-14 w-14 rounded-full border-gray-500 bg-transparent hover:bg-white/10 text-white">
                <ThumbsUp className="h-6 w-6" />
              </Button>
              <Button size="icon" variant="outline" className="h-14 w-14 rounded-full border-gray-500 bg-transparent hover:bg-white/10 text-white">
                <Share2 className="h-6 w-6" />
              </Button>
            </div>
            
            {content.tags && content.tags.length > 0 && (
              <div className="flex gap-2 pt-4">
                {content.tags.map(tag => (
                  <span key={tag} className="text-sm text-gray-400 hover:text-white cursor-pointer transition-colors">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-16 mt-12 space-y-16">
        {/* Episodes for Series */}
        {content.type === "series" && (
          <div className="border-t border-border/50 pt-12">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
              <div className="flex items-center gap-4">
                <h2 className="text-3xl font-bold text-white">Episodes</h2>
                <span className="text-muted-foreground">{episodes?.length || 0} Episodes</span>
              </div>
              <Dialog open={isAddingEpisode} onOpenChange={setIsAddingEpisode}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="border-border/50">
                    <Plus className="h-4 w-4 mr-2" /> Add Episode
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-card border-border/50 text-white max-w-lg">
                  <DialogHeader>
                    <DialogTitle>Add New Episode</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 pt-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Season</Label>
                        <Input type="number" value={epForm.season} onChange={(e) => setEpForm({...epForm, season: parseInt(e.target.value)})} className="bg-background/50" />
                      </div>
                      <div className="space-y-2">
                        <Label>Episode Number</Label>
                        <Input type="number" value={epForm.episodeNumber} onChange={(e) => setEpForm({...epForm, episodeNumber: parseInt(e.target.value)})} className="bg-background/50" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Title</Label>
                      <Input value={epForm.title} onChange={(e) => setEpForm({...epForm, title: e.target.value})} className="bg-background/50" />
                    </div>
                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea value={epForm.description} onChange={(e) => setEpForm({...epForm, description: e.target.value})} className="bg-background/50" />
                    </div>
                    <div className="space-y-2">
                      <Label>Thumbnail URL</Label>
                      <Input value={epForm.thumbnailUrl} onChange={(e) => setEpForm({...epForm, thumbnailUrl: e.target.value})} className="bg-background/50" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Video URL (Optional)</Label>
                        <Input value={epForm.videoUrl} onChange={(e) => setEpForm({...epForm, videoUrl: e.target.value})} className="bg-background/50" />
                      </div>
                      <div className="space-y-2">
                        <Label>Duration (min)</Label>
                        <Input type="number" value={epForm.duration} onChange={(e) => setEpForm({...epForm, duration: parseInt(e.target.value)})} className="bg-background/50" />
                      </div>
                    </div>
                  </div>
                  <DialogFooter className="mt-6">
                    <Button variant="outline" onClick={() => setIsAddingEpisode(false)}>Cancel</Button>
                    <Button onClick={handleAddEpisode} disabled={createEpisode.isPending}>
                      {createEpisode.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Episode"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
            
            {isLoadingEpisodes ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 w-full rounded-lg" />)}
              </div>
            ) : episodes?.length ? (
              <div className="space-y-4">
                {episodes.map((episode) => (
                  <div key={episode.id} className="flex flex-col md:flex-row gap-6 p-4 rounded-xl hover:bg-muted/30 transition-colors border border-transparent hover:border-border/50 group">
                    <div className="relative w-full md:w-64 aspect-video flex-shrink-0 rounded-md overflow-hidden bg-muted">
                      {episode.thumbnailUrl && (
                        <img 
                          src={episode.thumbnailUrl} 
                          alt={episode.title}
                          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                        />
                      )}
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                        <Play className="h-10 w-10 text-white fill-current shadow-lg" />
                      </div>
                    </div>
                    
                    <div className="flex-grow flex flex-col justify-center">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-lg font-bold text-white">
                          <span className="text-muted-foreground mr-2">{episode.episodeNumber}.</span>
                          {episode.title}
                        </h3>
                        <span className="text-sm text-muted-foreground">{episode.duration}m</span>
                      </div>
                      <p className="text-muted-foreground text-sm leading-relaxed line-clamp-3">
                        {episode.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-muted-foreground bg-muted/10 rounded-lg border border-border/50">
                No episodes available for this series yet.
              </div>
            )}
          </div>
        )}

        {/* More Like This */}
        <div className="border-t border-border/50 pt-8 -mx-4 md:-mx-16">
          <HorizontalRow 
            title="More Like This" 
            items={related?.filter(r => r.id !== content.id)} 
            isLoading={isLoadingRelated} 
          />
        </div>
      </div>
    </div>
  );
}
