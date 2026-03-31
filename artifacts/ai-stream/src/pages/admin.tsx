import { Link } from "wouter";
import { 
  useGetPlatformStats, 
  useListContent, 
  useDeleteContent,
  useGetStatsByGenre,
  useGetStatsByType,
  useHealthCheck,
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
  ExternalLink
} from "lucide-react";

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
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { getListContentQueryKey } from "@workspace/api-client-react";

function StatCard({ title, value, icon: Icon, isLoading }: any) {
  return (
    <Card className="bg-card/50 border-border/50 backdrop-blur-sm">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className="h-4 w-4 text-primary" />
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-8 w-24" />
        ) : (
          <div className="text-2xl font-bold text-white">{value}</div>
        )}
      </CardContent>
    </Card>
  );
}

export default function AdminDashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: stats, isLoading: isLoadingStats } = useGetPlatformStats();
  const { data: genreStats } = useGetStatsByGenre();
  const { data: typeStats } = useGetStatsByType();
  const { data: health } = useHealthCheck();
  const { data: content, isLoading: isLoadingContent } = useListContent({ limit: 100 });
  const deleteContent = useDeleteContent();

  const handleDelete = (id: number, title: string) => {
    if (confirm(`Are you sure you want to delete "${title}"?`)) {
      deleteContent.mutate({ id }, {
        onSuccess: () => {
          toast({ title: "Content deleted", description: `"${title}" has been removed.` });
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
          <p className="text-muted-foreground">Manage AI-generated content, monitor metrics, and curate the platform.</p>
        </div>
        <Link href="/publish">
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            Publish New Content
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <StatCard title="Total Content" value={stats?.totalContent} icon={BarChart3} isLoading={isLoadingStats} />
        <StatCard title="Movies" value={stats?.totalMovies} icon={Film} isLoading={isLoadingStats} />
        <StatCard title="Series" value={stats?.totalSeries} icon={Tv} isLoading={isLoadingStats} />
        <StatCard title="News" value={stats?.totalNews} icon={Newspaper} isLoading={isLoadingStats} />
        <StatCard title="Total Views" value={stats?.totalViews?.toLocaleString()} icon={Eye} isLoading={isLoadingStats} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
        <Card className="bg-card/50 border-border/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg">Content by Genre</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {genreStats?.map((stat) => (
                <Badge key={stat.genre} variant="outline" className="border-border/50 text-muted-foreground">
                  {stat.genre}: {stat.count}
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
             <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">API Health</span>
                  <Badge variant={health?.status === 'ok' ? 'default' : 'destructive'} className="bg-primary/20 text-primary">
                    {health?.status || 'Unknown'}
                  </Badge>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Types Distribution</span>
                  <div className="flex gap-2">
                    {typeStats?.map(stat => (
                      <span key={stat.type} className="text-xs text-muted-foreground uppercase">{stat.type}({stat.count})</span>
                    ))}
                  </div>
                </div>
             </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <h2 className="text-xl font-bold text-white">Content Library</h2>
        
        <div className="rounded-md border border-border/50 bg-card/30 backdrop-blur-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow className="border-border/50 hover:bg-transparent">
                <TableHead className="w-[300px]">Title</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Genre</TableHead>
                <TableHead>Year</TableHead>
                <TableHead className="text-right">Views</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoadingContent ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i} className="border-border/50">
                    <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-12" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-5 w-12 ml-auto" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto rounded-md" /></TableCell>
                  </TableRow>
                ))
              ) : content?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                    No content found. Start publishing!
                  </TableCell>
                </TableRow>
              ) : (
                content?.map((item: ContentItem) => (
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
                      <Badge variant="outline" className="text-[10px] uppercase border-border/50">
                        {item.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{item.genre}</TableCell>
                    <TableCell className="text-muted-foreground">{item.releaseYear}</TableCell>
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
                          <Link href={`/content/${item.id}`}>
                            <DropdownMenuItem className="cursor-pointer text-white hover:bg-muted/50">
                              <ExternalLink className="mr-2 h-4 w-4" />
                              View Public Page
                            </DropdownMenuItem>
                          </Link>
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
      </div>
    </div>
  );
}
