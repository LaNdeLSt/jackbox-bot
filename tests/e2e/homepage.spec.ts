import { test, expect } from '@playwright/test';

test.describe('Homepage', () => {
  test('should load homepage without errors', async ({ page }) => {
    await page.goto('/');
    
    // Check title
    await expect(page).toHaveTitle(/Music School Platform/);
    
    // Check hero section
    const heading = page.getByRole('heading', { name: /Платформа для музыкальных конкурсов/ });
    await expect(heading).toBeVisible();
  });

  test('guest can view public videos', async ({ page }) => {
    await page.goto('/');
    
    // Wait for videos section
    const videosSection = page.getByText('Недавние видео');
    await expect(videosSection).toBeVisible();
    
    // Should show videos or empty state
    const hasVideos = await page.locator('[href^="/video/"]').count();
    if (hasVideos > 0) {
      // Click first video
      await page.locator('[href^="/video/"]').first().click();
      
      // Should navigate to video page
      await expect(page).toHaveURL(/\/video\/.+/);
    }
  });

  test('navigation links are present', async ({ page }) => {
    await page.goto('/');
    
    // Check navbar links
    await expect(page.getByRole('link', { name: 'Главная' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Конкурсы/ })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Войти' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Регистрация' })).toBeVisible();
  });
});
