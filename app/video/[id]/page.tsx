import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth-helpers';
import { canAccessVideo } from '@/lib/rbac';
import { formatRelativeTime } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Eye, ThumbsUp, Flag, Calendar } from 'lucide-react';

interface VideoPageProps {
  params: {
    id: string;
  };
}

export default async function VideoPage({ params }: VideoPageProps) {
  const user = await getCurrentUser();
  
  const video = await db.video.findUnique({
    where: { id: params.id },
    include: {
      owner: {
        select: {
          id: true,
          name: true,
          minor: true,
        },
      },
      competition: {
        select: {
          id: true,
          title: true,
        },
      },
      viewAggregate: true,
    },
  });

  if (!video) {
    notFound();
  }

  // Check access permissions
  const userRole = user?.role || 'guest';
  const isOwner = user?.id === video.ownerId;
  const hasAccess = canAccessVideo(userRole, video.privacy, isOwner);

  if (!hasAccess) {
    return (
      <div className="container py-16 text-center">
        <h1 className="text-3xl font-bold mb-4">Доступ запрещён</h1>
        <p className="text-muted-foreground mb-8">
          У вас нет прав для просмотра этого видео.
        </p>
        <Button asChild>
          <a href="/">На главную</a>
        </Button>
      </div>
    );
  }

  // Increment view count (in production, use a separate API call to avoid caching issues)
  await db.viewAggregate.upsert({
    where: { videoId: video.id },
    create: {
      videoId: video.id,
      views: 1,
      likes: 0,
    },
    update: {
      views: {
        increment: 1,
      },
    },
  });

  const commentsDisabled = video.owner.minor;

  return (
    <div className="container py-8">
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Video Player */}
        <div className="lg:col-span-2 space-y-6">
          {/* Player Placeholder */}
          <div className="aspect-video bg-black rounded-lg flex items-center justify-center text-white">
            {video.hlsManifestUrl ? (
              <div className="text-center">
                <p className="mb-2">HLS Player</p>
                <p className="text-sm text-gray-400">{video.hlsManifestUrl}</p>
              </div>
            ) : (
              <div className="text-center">
                <p className="mb-2">Видео обрабатывается...</p>
                <p className="text-sm text-gray-400">Статус: {video.transcodingStatus}</p>
              </div>
            )}
          </div>

          {/* Video Info */}
          <div>
            <h1 className="text-3xl font-bold mb-2">{video.title}</h1>
            
            <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
              <span className="flex items-center gap-1">
                <Eye className="h-4 w-4" />
                {video.viewAggregate?.views || 0} просмотров
              </span>
              <span className="flex items-center gap-1">
                <ThumbsUp className="h-4 w-4" />
                {video.viewAggregate?.likes || 0}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {formatRelativeTime(video.createdAt)}
              </span>
            </div>

            {/* Actions */}
            <div className="flex gap-2 mb-6">
              {user && (
                <>
                  <Button variant="outline" size="sm">
                    <ThumbsUp className="h-4 w-4 mr-2" />
                    Нравится
                  </Button>
                  <Button variant="outline" size="sm">
                    <Flag className="h-4 w-4 mr-2" />
                    Пожаловаться
                  </Button>
                </>
              )}
            </div>

            {/* Description */}
            {video.description && (
              <Card>
                <CardContent className="pt-6">
                  <h3 className="font-semibold mb-2">Описание</h3>
                  <p className="text-sm whitespace-pre-wrap">{video.description}</p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Comments Section */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="font-semibold mb-4">Комментарии</h3>
              {commentsDisabled ? (
                <div className="text-center py-8 bg-muted rounded-lg">
                  <p className="text-muted-foreground">
                    Комментарии отключены для видео несовершеннолетних
                  </p>
                </div>
              ) : user ? (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Комментарии будут доступны в следующей версии
                  </p>
                </div>
              ) : (
                <div className="text-center py-8 bg-muted rounded-lg">
                  <p className="text-muted-foreground mb-4">
                    Войдите, чтобы оставлять комментарии
                  </p>
                  <Button asChild>
                    <a href="/auth/signin">Войти</a>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Author Info */}
          <Card>
            <CardContent className="pt-6">
              <h3 className="font-semibold mb-4">Автор</h3>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center text-lg font-bold">
                  {video.owner.name?.[0] || 'U'}
                </div>
                <div>
                  <p className="font-medium">{video.owner.name || 'Пользователь'}</p>
                  <p className="text-sm text-muted-foreground">
                    {video.privacy === 'public' ? 'Публичное' : 'Приватное'} видео
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Competition Info */}
          {video.competition && (
            <Card>
              <CardContent className="pt-6">
                <h3 className="font-semibold mb-2">Конкурс</h3>
                <a
                  href={`/competition/${video.competition.id}`}
                  className="text-primary hover:underline"
                >
                  {video.competition.title}
                </a>
              </CardContent>
            </Card>
          )}

          {/* Metadata */}
          <Card>
            <CardContent className="pt-6 space-y-3">
              <h3 className="font-semibold mb-3">Информация</h3>
              {video.instrument && (
                <div>
                  <span className="text-sm text-muted-foreground">Инструмент:</span>
                  <p className="font-medium">{video.instrument}</p>
                </div>
              )}
              {video.tags && video.tags.length > 0 && (
                <div>
                  <span className="text-sm text-muted-foreground">Теги:</span>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {video.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-1 bg-muted text-sm rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {video.durationSec && (
                <div>
                  <span className="text-sm text-muted-foreground">Длительность:</span>
                  <p className="font-medium">
                    {Math.floor(video.durationSec / 60)}:
                    {(video.durationSec % 60).toString().padStart(2, '0')}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
