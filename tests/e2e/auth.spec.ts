import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test('should navigate to signup page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Регистрация' }).click();
    
    await expect(page).toHaveURL('/auth/signup');
    await expect(page.getByRole('heading', { name: 'Регистрация' })).toBeVisible();
  });

  test('should navigate to signin page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Войти' }).click();
    
    await expect(page).toHaveURL('/auth/signin');
    await expect(page.getByRole('heading', { name: 'Вход' })).toBeVisible();
  });

  test('should show validation errors on invalid signup', async ({ page }) => {
    await page.goto('/auth/signup');
    
    // Try to submit without filling fields
    await page.getByRole('button', { name: /Зарегистрироваться/ }).click();
    
    // HTML5 validation should prevent submission
    const nameInput = page.getByLabel('Имя');
    await expect(nameInput).toHaveAttribute('required');
  });

  test('should show error on invalid signin', async ({ page }) => {
    await page.goto('/auth/signin');
    
    // Fill with invalid credentials
    await page.getByLabel('Email').fill('invalid@test.com');
    await page.getByLabel('Пароль').fill('wrongpassword');
    await page.getByRole('button', { name: 'Войти' }).click();
    
    // Should show error message
    await expect(page.getByText(/Неверный email или пароль/)).toBeVisible();
  });

  test('should sign in with valid credentials', async ({ page }) => {
    await page.goto('/auth/signin');
    
    // Use test account from seed
    await page.getByLabel('Email').fill('user@demo.test');
    await page.getByLabel('Пароль').fill('Passw0rd!');
    await page.getByRole('button', { name: 'Войти' }).click();
    
    // Should redirect to homepage and show user menu
    await expect(page).toHaveURL('/');
    await expect(page.getByText('Participant User')).toBeVisible();
  });
});
