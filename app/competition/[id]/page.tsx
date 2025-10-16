import { notFound } from 'next/navigation';
import Link from 'next/link';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth-helpers';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trophy, Calendar, Users, FileText } from 'lucide-react';
import { formatDate, formatDateTime } from '@/lib/utils';

interface CompetitionPageProps {
  params: {
    id: string;
  };
}

export default async function CompetitionPage({ params }: CompetitionPageProps) {
  const user = await getCurrentUser();
  
  const competition = await db.competition.findUnique({
    where: { id: params.id },
    include: {
      categories: {
        include: {
          _count: {
            select: {
              submissions: true,
            },
          },
        },
      },
      _count: {
        select: {
          submissions: true,
        },
      },
    },
  });

  if (!competition || (!competition.isPublic && user?.role !== 'admin')) {
    notFound();
  }

  const isActive = new Date(competition.deadlineAt) > new Date();
  const hasStarted = new Date(competition.startsAt) <= new Date();

  return (
    <div className="container py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
          <Trophy className="h-4 w-4" />
          <span>Конкурс</span>
        </div>
        <h1 className="text-4xl font-display font-bold mb-4">{competition.title}</h1>
        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            Начало: {formatDate(competition.startsAt)}
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            Дедлайн: {formatDate(competition.deadlineAt)}
          </span>
          <span className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            {competition._count.submissions} заявок
          </span>
        </div>
        
        {isActive && hasStarted && user && (
          <div className="mt-4">
            <Button size="lg" asChild>
              <Link href={`/submit/${competition.id}`}>
                <FileText className="mr-2 h-5 w-5" />
                Подать заявку
              </Link>
            </Button>
          </div>
        )}
        {!hasStarted && (
          <div className="mt-4 p-4 bg-muted rounded-lg">
            <p className="text-sm">Приём заявок начнётся {formatDateTime(competition.startsAt)}</p>
          </div>
        )}
        {!isActive && (
          <div className="mt-4 p-4 bg-destructive/10 text-destructive rounded-lg">
            <p className="text-sm font-medium">Конкурс завершён</p>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          {competition.description && (
            <Card>
              <CardHeader>
                <CardTitle>Описание</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap">{competition.description}</p>
              </CardContent>
            </Card>
          )}

          {/* Rules */}
          {competition.rules && (
            <Card>
              <CardHeader>
                <CardTitle>Правила</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap">{competition.rules}</p>
              </CardContent>
            </Card>
          )}

          {/* Categories */}
          <Card>
            <CardHeader>
              <CardTitle>Категории</CardTitle>
            </CardHeader>
            <CardContent>
              {competition.categories.length > 0 ? (
                <div className="space-y-4">
                  {competition.categories.map((category) => (
                    <div key={category.id} className="p-4 border rounded-lg">
                      <h3 className="font-semibold mb-2">{category.name}</h3>
                      <div className="space-y-1 text-sm text-muted-foreground">
                        {category.ageMin && category.ageMax && (
                          <p>Возраст: {category.ageMin}-{category.ageMax} лет</p>
                        )}
                        {category.instrument && (
                          <p>Инструмент: {category.instrument}</p>
                        )}
                        {category.level && (
                          <p>
                            Уровень:{' '}
                            {category.level === 'beginner'
                              ? 'Начальный'
                              : category.level === 'intermediate'
                              ? 'Средний'
                              : 'Продвинутый'}
                          </p>
                        )}
                        <p className="font-medium text-foreground">
                          Заявок: {category._count.submissions}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">Категории не определены</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Info */}
          <Card>
            <CardHeader>
              <CardTitle>Информация</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <span className="text-sm text-muted-foreground">Статус:</span>
                <p className="font-medium">
                  {!hasStarted
                    ? 'Ещё не начался'
                    : isActive
                    ? 'Приём заявок'
                    : 'Завершён'}
                </p>
              </div>
              <div>
                <span className="text-sm text-muted-foreground">Категорий:</span>
                <p className="font-medium">{competition.categories.length}</p>
              </div>
              <div>
                <span className="text-sm text-muted-foreground">Всего заявок:</span>
                <p className="font-medium">{competition._count.submissions}</p>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          {user && isActive && hasStarted && (
            <Card>
              <CardHeader>
                <CardTitle>Действия</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button className="w-full" asChild>
                  <Link href={`/submit/${competition.id}`}>Подать заявку</Link>
                </Button>
                {(user.role === 'admin' || user.role === 'organizer') && (
                  <Button variant="outline" className="w-full" asChild>
                    <Link href={`/admin/competitions/${competition.id}`}>
                      Управление
                    </Link>
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
