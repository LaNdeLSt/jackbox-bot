'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from './ui/button';
import { Music, Video, Trophy, User, LogOut, Menu } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavbarProps {
  user?: {
    id: string;
    name?: string | null;
    role: string;
  } | null;
}

export function Navbar({ user }: NavbarProps) {
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path || pathname.startsWith(path + '/');

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center space-x-2">
            <Music className="h-6 w-6" />
            <span className="font-display text-xl font-bold">MusicPlatform</span>
          </Link>

          <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
            <Link
              href="/"
              className={cn(
                'transition-colors hover:text-foreground/80',
                isActive('/') && pathname === '/' ? 'text-foreground' : 'text-foreground/60'
              )}
            >
              Главная
            </Link>
            <Link
              href="/competitions"
              className={cn(
                'transition-colors hover:text-foreground/80',
                isActive('/competitions') ? 'text-foreground' : 'text-foreground/60'
              )}
            >
              <Trophy className="inline h-4 w-4 mr-1" />
              Конкурсы
            </Link>
            {user && (
              <>
                <Link
                  href="/upload"
                  className={cn(
                    'transition-colors hover:text-foreground/80',
                    isActive('/upload') ? 'text-foreground' : 'text-foreground/60'
                  )}
                >
                  <Video className="inline h-4 w-4 mr-1" />
                  Загрузить
                </Link>
                {(user.role === 'judge' || user.role === 'admin') && (
                  <Link
                    href="/judge/queue"
                    className={cn(
                      'transition-colors hover:text-foreground/80',
                      isActive('/judge') ? 'text-foreground' : 'text-foreground/60'
                    )}
                  >
                    Судейство
                  </Link>
                )}
                {(user.role === 'moderator' || user.role === 'admin') && (
                  <Link
                    href="/admin/moderation"
                    className={cn(
                      'transition-colors hover:text-foreground/80',
                      isActive('/admin') ? 'text-foreground' : 'text-foreground/60'
                    )}
                  >
                    Модерация
                  </Link>
                )}
              </>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <span className="text-sm text-muted-foreground hidden sm:inline">
                {user.name || 'Пользователь'}
              </span>
              <Button variant="ghost" size="icon" asChild>
                <Link href="/profile">
                  <User className="h-5 w-5" />
                </Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/api/auth/signout">
                  <LogOut className="h-4 w-4 mr-2" />
                  Выйти
                </Link>
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/auth/signin">Войти</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/auth/signup">Регистрация</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
