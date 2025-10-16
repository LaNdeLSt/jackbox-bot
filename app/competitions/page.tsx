import Link from 'next/link';
import { db } from '@/lib/db';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trophy, Calendar, Users } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export default async function CompetitionsPage() {
  const competitions = await db.competition.findMany({
    where: {
      isPublic: true,
    },
    include: {
      categories: true,
      _count: {
        select: {
          submissions: true,
        },
      },
    },
    orderBy: {
      deadlineAt: 'asc',
    },
  });

  const activeCompetitions = competitions.filter((c) => new Date(c.deadlineAt) > new Date());
  const pastCompetitions = competitions.filter((c) => new Date(c.deadlineAt) <= new Date());

  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-display font-bold mb-2">Конкурсы</h1>
        <p className="text-xl text-muted-foreground">
          Примите участие в музыкальных конкурсах и покажите свой талант
        </p>
      </div>

      {/* Active Competitions */}
      <section className="mb-12">
        <div className="flex items-center gap-2 mb-6">
          <Trophy className="h-6 w-6 text-primary" />
          <h2 className="text-2xl font-display font-bold">Актуальные конкурсы</h2>
        </div>
        
        {activeCompetitions.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {activeCompetitions.map((competition) => (
              <Card key={competition.id} className="flex flex-col">
                <CardHeader>
                  <CardTitle className="line-clamp-2">{competition.title}</CardTitle>
                  <CardDescription className="line-clamp-3">
                    {competition.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col justify-end">
                  <div className="space-y-2 mb-4 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>Начало: {formatDate(competition.startsAt)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>Дедлайн: {formatDate(competition.deadlineAt)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Users className="h-4 w-4" />
                      <span>{competition._count.submissions} заявок</span>
                    </div>
                    <div className="text-muted-foreground">
                      Категорий: {competition.categories.length}
                    </div>
                  </div>
                  <Button className="w-full" asChild>
                    <Link href={`/competition/${competition.id}`}>Подробнее</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-muted rounded-lg">
            <Trophy className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">Нет активных конкурсов</p>
          </div>
        )}
      </section>

      {/* Past Competitions */}
      {pastCompetitions.length > 0 && (
        <section>
          <h2 className="text-2xl font-display font-bold mb-6">Завершённые конкурсы</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {pastCompetitions.map((competition) => (
              <Card key={competition.id}>
                <CardHeader>
                  <CardTitle className="text-lg">{competition.title}</CardTitle>
                  <CardDescription>
                    Завершён: {formatDate(competition.deadlineAt)}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      {competition._count.submissions} заявок
                    </span>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/competition/${competition.id}`}>Результаты</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
