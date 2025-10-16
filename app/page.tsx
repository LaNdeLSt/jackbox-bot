import Link from 'next/link';
import { db } from '@/lib/db';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play, Trophy, Users, Video } from 'lucide-react';
import { formatRelativeTime } from '@/lib/utils';

export default async function HomePage() {
  // Fetch recent public videos
  const videos = await db.video.findMany({
    where: {
      privacy: 'public',
    },
    include: {
      owner: {
        select: {
          id: true,
          name: true,
        },
      },
      viewAggregate: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
    take: 8,
  });

  // Fetch active competitions
  const competitions = await db.competition.findMany({
    where: {
      isPublic: true,
      deadlineAt: {
        gte: new Date(),
      },
    },
    include: {
      _count: {
        select: {
          submissions: true,
        },
      },
    },
    orderBy: {
      deadlineAt: 'asc',
    },
    take: 4,
  });

  return (
    <div className="container py-8">
      {/* Hero Section */}
      <section className="mb-16 text-center">
        <h1 className="font-display text-4xl md:text-6xl font-bold mb-4">
          Платформа для музыкальных конкурсов
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          Делитесь выступлениями, участвуйте в конкурсах и развивайте свой музыкальный талант
        </p>
        <div className="flex gap-4 justify-center">
          <Button size="lg" asChild>
            <Link href="/competitions">
              <Trophy className="mr-2 h-5 w-5" />
              Конкурсы
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/auth/signup">
              <Users className="mr-2 h-5 w-5" />
              Зарегистрироваться
            </Link>
          </Button>
        </div>
      </section>

      {/* Active Competitions */}
      {competitions.length > 0 && (
        <section className="mb-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-display font-bold">Актуальные конкурсы</h2>
            <Button variant="ghost" asChild>
              <Link href="/competitions">Все конкурсы →</Link>
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {competitions.map((competition) => (
              <Card key={competition.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="line-clamp-2">{competition.title}</CardTitle>
                  <CardDescription>
                    Дедлайн: {new Date(competition.deadlineAt).toLocaleDateString('ru-RU')}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-muted-foreground mb-4">
                    Заявок: {competition._count.submissions}
                  </div>
                  <Button className="w-full" asChild>
                    <Link href={`/competition/${competition.id}`}>Подробнее</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Recent Videos */}
      <section>
        <h2 className="text-3xl font-display font-bold mb-6">Недавние видео</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {videos.map((video) => (
            <Link
              key={video.id}
              href={`/video/${video.id}`}
              className="group block space-y-3"
            >
              <div className="aspect-video bg-muted rounded-lg overflow-hidden relative">
                {video.thumbnailUrl ? (
                  <img
                    src={video.thumbnailUrl}
                    alt={video.title}
                    className="object-cover w-full h-full group-hover:scale-105 transition-transform"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <Video className="h-12 w-12 text-muted-foreground" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Play className="h-12 w-12 text-white" />
                </div>
                {video.durationSec && (
                  <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded">
                    {Math.floor(video.durationSec / 60)}:
                    {(video.durationSec % 60).toString().padStart(2, '0')}
                  </div>
                )}
              </div>
              <div>
                <h3 className="font-semibold line-clamp-2 group-hover:text-primary transition-colors">
                  {video.title}
                </h3>
                <p className="text-sm text-muted-foreground">{video.owner.name}</p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{video.viewAggregate?.views || 0} просмотров</span>
                  <span>•</span>
                  <span>{formatRelativeTime(video.createdAt)}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
        {videos.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <Video className="h-12 w-12 mx-auto mb-4" />
            <p>Пока нет видео. Станьте первым!</p>
            <Button className="mt-4" asChild>
              <Link href="/upload">Загрузить видео</Link>
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
