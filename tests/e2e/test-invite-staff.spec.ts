import { test, expect } from '@playwright/test';

test('staff invite accept → signup → callback finalizes to staff', async ({ page, request }) => {
  test.slow();
  // Manager must be authenticated in environment; create invite via API
  const create = await request.post('/api/invitations/create', {
    data: { email: `e2e+${Date.now()}@example.com`, store_id: process.env.E2E_STORE_ID },
  });
  expect(create.ok()).toBeTruthy();
  const { link } = await create.json();
  expect(link).toBeTruthy();

  // Visit invite link and request signup email
  await page.goto(link);
  await expect(page.getByText('초대가 확인되었습니다')).toBeVisible();
  await page.getByPlaceholder('비밀번호').fill('password-1234');
  await page.getByRole('button', { name: '가입 메일 받기' }).click();

  // At this point, email verification is out of scope for E2E here.
  // This test validates the UI flow up to sending the signup email.
  await expect(page.getByText('가입 링크를 이메일로 전송했어요')).toBeVisible();
});


