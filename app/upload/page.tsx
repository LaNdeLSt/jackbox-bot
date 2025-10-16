'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Upload, Video } from 'lucide-react';

export default function UploadPage() {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  return (
    <div className="container py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-4xl font-display font-bold mb-2">Загрузить видео</h1>
        <p className="text-xl text-muted-foreground">
          Поделитесь своим музыкальным выступлением
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Новое видео</CardTitle>
          <CardDescription>
            Загрузите видео и заполните информацию о выступлении
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Видео файл</label>
              <div className="border-2 border-dashed rounded-lg p-8 text-center">
                <Video className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-sm text-muted-foreground mb-4">
                  Перетащите файл сюда или нажмите для выбора
                </p>
                <Input
                  type="file"
                  accept="video/*"
                  className="max-w-xs mx-auto"
                  disabled={uploading}
                />
                <p className="text-xs text-muted-foreground mt-2">
                  Максимальный размер: 500 МБ
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="title" className="text-sm font-medium">
                Название *
              </label>
              <Input
                id="title"
                placeholder="Название вашего выступления"
                required
                disabled={uploading}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="description" className="text-sm font-medium">
                Описание
              </label>
              <textarea
                id="description"
                className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="Расскажите о вашем выступлении..."
                disabled={uploading}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="instrument" className="text-sm font-medium">
                  Инструмент
                </label>
                <Input
                  id="instrument"
                  placeholder="Фортепиано, Скрипка..."
                  disabled={uploading}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="privacy" className="text-sm font-medium">
                  Приватность
                </label>
                <select
                  id="privacy"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={uploading}
                >
                  <option value="public">Публичное</option>
                  <option value="unlisted">По ссылке</option>
                  <option value="jury">Только жюри</option>
                </select>
              </div>
            </div>

            {error && (
              <div className="text-sm text-destructive">{error}</div>
            )}

            <div className="flex gap-4">
              <Button type="submit" disabled={uploading}>
                <Upload className="h-4 w-4 mr-2" />
                {uploading ? 'Загрузка...' : 'Загрузить видео'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/')}
                disabled={uploading}
              >
                Отмена
              </Button>
            </div>
          </form>

          <div className="mt-8 p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">
              <strong>Примечание:</strong> Загрузка и транскодирование видео будет реализована в полной версии.
              Для демонстрации используйте тестовые данные из seed.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
