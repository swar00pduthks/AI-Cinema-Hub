import { useState } from "react";
import { Link } from "wouter";
import { 
  useGetPlatformStats, 
  useListContent, 
  useAdminListContent,
  useApproveContent,
  useRejectContent,
  useDeleteContent,
  useGetStatsByGenre,
  useGetStatsByType,
  useHealthCheck,
  useGetAdminStats,
  getAdminListContentQueryKey,
  getGetAdminStatsQueryKey,
  getListContentQueryKey,
  ContentItem
} from "@workspace/api-client-react";
import { 
  BarChart3, 
  Film, 
  Tv, 
  Newspaper, 
  Eye, 
  MoreVertical, 
  Trash2, 
  Edit,
  ExternalLink,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Loader2
} from "lucide-react";
import { format } from "date-fns";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

function StatCard({ title, value, icon: Icon, isLoading, highlight }: any) {
  return (
    <Card className={`bg-card/50 border-border/50 backdrop-blur-sm ${highlight ? 'border-primary/50 shadow-[0_0_15px_rgba(225,29,72,0.15)]' : ''}`}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className={`h-4 w-4 ${highlight ? 'text-primary animate-pulse' : 'text-primary'}`} />
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-8 w-24" />
        ) : (
          <div className="text-2xl font-bold text-white">{value ?? 0}</div>
        )}
      </CardContent>
    </Card>
  );
}

export default function AdminDashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: adminStats, isLoading: isLoadingStats } = useGetAdminStats();
  const { data: genreStats } = useGetStatsByGenre();
  const { data: typeStats } = useGetStatsByType();
  const { data: health } = useHealthCheck();
  
  const { data: pendingContent, isLoading: isLoadingPending } = useAdminListContent({ status: 'pending', limit: 100 });
  const { data: allContent, isLoading: isLoadingAll } = useAdminListContent({ limit: 100 });
  
  const approveContent = useApproveContent();
  const rejectContent = useRejectContent();
  const deleteContent = useDeleteContent();

  const [rejectingId, setRejectingId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const handleApprove = (id: number) => {
    approveContent.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Content approved", description: "The content is now live." });
        queryClient.invalidateQueries({ queryKey: getAdminListContentQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetAdminStatsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getListContentQueryKey() });
      },
      onError: () => {
        toast({ variant: "destructive", title: "Error", description: "Failed to approve content." });
      }
    });
  };

  const handleReject = () => {
    if (!rejectingId || !rejectReason.trim()) return;
    rejectContent.mutate({ id: rejectingId, data: { reason: rejectReason } }, {
      onSuccess: () => {
        toast({ title: "Content rejected", description: "The content has been rejected." });
        queryClient.invalidateQueries({ queryKey: getAdminListContentQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetAdminStatsQueryKey() });
        setRejectingId(null);
        setRejectReason("");
      },
      onError: () => {
        toast({ variant: "destructive", title: "Error", description: "Failed to reject content." });
      }
    });
  };

  const handleDelete = (id: number, title: string) => {
    if (confirm(`Are you sure you want to delete "${title}"?`)) {
      deleteContent.mutate({ id }, {
        onSuccess: () => {
          toast({ title: "Content deleted", description: `"${title}" has been removed.` });
          queryClient.invalidateQueries({ queryKey: getAdminListContentQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetAdminStatsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListContentQueryKey() });
        },
        onError: () => {
          toast({ variant: "destructive", title: "Error", description: "Failed to delete content." });
        }
      });
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-7xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-bold font-serif tracking-tight text-white mb-2">Platform Administration</h1>
          <p className="text-muted-foreground">Manage AI-generated content, moderate submissions, and monitor metrics.</p>
        </div>
        <Link href="/publish">
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            Publish New Content
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4 mb-8">
        <StatCard title="Total Views" value={adminStats?.totalViews?.toLocaleString()} icon={Eye} isLoading={isLoadingStats} />
        <StatCard title="Total Content" value={adminStats?.totalContent} icon={BarChart3} isLoading={isLoadingStats} />
        <StatCard title="Movies" value={adminStats?.totalMovies} icon={Film} isLoading={isLoadingStats} />
        <StatCard title="Series" value={adminStats?.totalSeries} icon={Tv} isLoading={isLoadingStats} />
        <StatCard title="News" value={adminStats?.totalNews} icon={Newspaper} isLoading={isLoadingStats} />
        <StatCard 
          title="Pending" 
          value={adminStats?.pendingCount} 
          icon={Clock} 
          isLoading={isLoadingStats} 
          highlight={(adminStats?.pendingCount ?? 0) > 0} 
        />
        <StatCard title="Approved" value={adminStats?.approvedCount} icon={CheckCircle} isLoading={isLoadingStats} />
        <StatCard title="Rejected" value={adminStats?.rejectedCount} icon={XCircle} isLoading={isLoadingStats} />
      </div>

      <Tabs defaultValue="queue" className="space-y-6">
        <TabsList className="bg-card/50 border border-border/50 h-12 px-2">
          <TabsTrigger value="queue" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-base h-9">
            Review Queue
            {(adminStats?.pendingCount ?? 0) > 0 && (
              <Badge variant="secondary" className="ml-2 bg-background/50 text-foreground">{adminStats?.pendingCount}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="all" className="text-base h-9">All Content</TabsTrigger>
          <TabsTrigger value="analytics" className="text-base h-9">Analytics</TabsTrigger>
        </TabsList>
        
        <TabsContent value="queue" className="m-0 space-y-4">
          <div className="flex items-center gap-2 mb-4 text-primary">
            <AlertCircle className="w-5 h-5" />
            <h2 className="text-xl font-bold">Pending Review</h2>
          </div>
          
          <div className="rounded-md border border-border/50 bg-card/30 backdrop-blur-sm overflow-hidden">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead className="w-[350px]">Content</TableHead>
                  <TableHead>AI Model</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoadingPending ? (
                  <TableRow><TableCell colSpan={4} className="text-center py-8"><Loader2 className="w-6 h-6 animate-spin mx-auto text-muted-foreground" /></TableCell></TableRow>
                ) : pendingContent?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                      No content pending review. All caught up!
                    </TableCell>
                  </TableRow>
                ) : (
                  pendingContent?.map((item: ContentItem) => (
                    <TableRow key={item.id} className="border-border/50 hover:bg-muted/20">
                      <TableCell>
                        <div className="flex gap-4">
                          <div className="w-28 h-16 bg-muted rounded overflow-hidden flex-shrink-0">
                            <img src={item.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                          </div>
                          <div className="flex flex-col justify-center gap-1 max-w-[250px]">
                            <span className="font-semibold text-white truncate" title={item.title}>{item.title}</span>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-[10px] uppercase border-border/50">{item.type}</Badge>
                              <span className="text-xs text-muted-foreground">{item.genre}</span>
                            </div>
                            <span className="text-xs text-muted-foreground truncate" title={item.description}>{item.description}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm font-mono text-muted-foreground">{item.aiModel || 'Manual'}</span>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-muted-foreground">{format(new Date(item.createdAt), "MMM d, yyyy")}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button 
                            size="sm" 
                            className="bg-green-600/20 text-green-500 hover:bg-green-600 hover:text-white border border-green-600/50"
                            onClick={() => handleApprove(item.id)}
                            disabled={approveContent.isPending}
                          >
                            <CheckCircle className="w-4 h-4 mr-1.5" /> Approve
                          </Button>
                          <Button 
                            size="sm" 
                            className="bg-red-600/20 text-red-500 hover:bg-red-600 hover:text-white border border-red-600/50"
                            onClick={() => setRejectingId(item.id)}
                          >
                            <XCircle className="w-4 h-4 mr-1.5" /> Reject
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="all" className="m-0 space-y-4">
          <h2 className="text-xl font-bold text-white mb-4">Content Library</h2>
          
          <div className="rounded-md border border-border/50 bg-card/30 backdrop-blur-sm overflow-hidden">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead className="w-[300px]">Title</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Genre</TableHead>
                  <TableHead className="text-right">Views</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoadingAll ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i} className="border-border/50">
                      <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-5 w-12 ml-auto" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto rounded-md" /></TableCell>
                    </TableRow>
                  ))
                ) : allContent?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                      No content found in library.
                    </TableCell>
                  </TableRow>
                ) : (
                  allContent?.map((item: ContentItem) => (
                    <TableRow key={item.id} className="border-border/50 hover:bg-muted/20">
                      <TableCell className="font-medium text-white">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-6 bg-muted rounded overflow-hidden flex-shrink-0">
                            <img src={item.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                          </div>
                          <span className="truncate">{item.title}</span>
                          {item.isFeatured && <Badge variant="secondary" className="text-[10px] h-4 px-1 py-0">Featured</Badge>}
                        </div>
                      </TableCell>
                      <TableCell>
                        {item.status === 'approved' && <Badge className="bg-green-500/10 text-green-500 border-green-500/30">APPROVED</Badge>}
                        {item.status === 'pending' && <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/30">PENDING</Badge>}
                        {item.status === 'rejected' && (
                           <TooltipProvider>
                             <Tooltip>
                               <TooltipTrigger asChild>
                                 <Badge className="bg-red-500/10 text-red-500 border-red-500/30 cursor-help">REJECTED</Badge>
                               </TooltipTrigger>
                               <TooltipContent className="bg-red-950 text-white border-red-900">
                                 <p>Reason: {item.rejectionReason || "No reason provided"}</p>
                               </TooltipContent>
                             </Tooltip>
                           </TooltipProvider>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px] uppercase border-border/50">
                          {item.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{item.genre}</TableCell>
                      <TableCell className="text-right text-muted-foreground font-mono">
                        {item.viewCount.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Open menu</span>
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-card border-border/50">
                            {item.status === 'approved' && (
                              <Link href={`/content/${item.id}`}>
                                <DropdownMenuItem className="cursor-pointer text-white hover:bg-muted/50">
                                  <ExternalLink className="mr-2 h-4 w-4" />
                                  View Public Page
                                </DropdownMenuItem>
                              </Link>
                            )}
                            <Link href={`/publish?edit=${item.id}`}>
                              <DropdownMenuItem className="cursor-pointer text-white hover:bg-muted/50">
                                <Edit className="mr-2 h-4 w-4" />
                                Edit Metadata
                              </DropdownMenuItem>
                            </Link>
                            <DropdownMenuSeparator className="bg-border/50" />
                            <DropdownMenuItem 
                              onClick={() => handleDelete(item.id, item.title)}
                              className="cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="m-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="bg-card/50 border-border/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg">Content by Genre</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {genreStats?.map((stat) => (
                    <Badge key={stat.genre} variant="outline" className="border-border/50 text-muted-foreground px-3 py-1">
                      {stat.genre} <span className="ml-2 text-white">{stat.count}</span>
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card/50 border-border/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg">System Status</CardTitle>
              </CardHeader>
              <CardContent>
                 <div className="flex flex-col gap-4">
                    <div className="flex justify-between items-center text-sm border-b border-border/50 pb-2">
                      <span className="text-muted-foreground">API Health</span>
                      <Badge variant={health?.status === 'ok' ? 'default' : 'destructive'} className="bg-green-500/20 text-green-500">
                        {health?.status || 'Unknown'}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">Types Distribution</span>
                      <div className="flex gap-2">
                        {typeStats?.map(stat => (
                          <Badge key={stat.type} variant="secondary" className="uppercase bg-muted">
                            {stat.type} <span className="ml-1 opacity-70">({stat.count})</span>
                          </Badge>
                        ))}
                      </div>
                    </div>
                 </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={!!rejectingId} onOpenChange={(open) => !open && setRejectingId(null)}>
        <DialogContent className="sm:max-w-[425px] bg-card border-border/50">
          <DialogHeader>
            <DialogTitle className="text-xl">Reject Content</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this content. This will be visible to the creator.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="reason" className="mb-2 block text-muted-foreground">Rejection Reason</Label>
            <Textarea
              id="reason"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Content violates platform guidelines..."
              className="bg-background/50 h-24"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectingId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleReject} disabled={!rejectReason.trim() || rejectContent.isPending}>
              {rejectContent.isPending ? "Rejecting..." : "Confirm Rejection"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
