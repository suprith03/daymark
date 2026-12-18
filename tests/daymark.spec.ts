import { expect, test, type Page } from '@playwright/test'

const areas = ['Projects', 'Clients', 'Finance', 'Hiring', 'Sales']
const quote = 'Can we review the new homepage'
const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: typeof name === 'string' })
const rows = (page: Page) => page.locator('.work-list .row-link')

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Good morning, Alex' })).toBeVisible()
})

test('Home shows the latest message, work from five areas, ownership and client filters', async ({
  page,
}) => {
  await expect(rows(page)).toHaveCount(8)
  for (const area of areas) await expect(rows(page).filter({ hasText: area }).first()).toBeVisible()
  await expect(page.getByText(quote, { exact: false })).toBeInViewport({ ratio: 1 })
  await button(page, 'Waiting on us 5').click()
  await expect(rows(page)).toHaveCount(5)
  await button(page, 'Waiting on client 3').click()
  await expect(rows(page)).toHaveCount(3)
  await button(page, 'Filter').click()
  await page.getByRole('combobox', { name: 'Client', exact: true }).selectOption('northstar')
  await button(page, 'Apply filters').click()
  await expect(rows(page)).toHaveCount(1)
  await expect(rows(page)).toContainText('Sign off on support proposal')
  await button(page, 'Clear filters').click()
  await expect(rows(page)).toHaveCount(3)
})

test('Client brief combines five workspaces, saves notes and copies a usable summary', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await button(page, 'Prepare for call').click()
  await expect(page).toHaveURL(/clients\/northstar/)
  await expect(page.getByText(quote, { exact: false })).toBeInViewport({ ratio: 1 })
  for (const area of areas) await expect(rows(page).filter({ hasText: area })).toHaveCount(1)
  await page.getByRole('textbox', { name: 'Call notes' }).fill('Maya to confirm release date')
  await page.reload()
  await expect(page.getByRole('textbox', { name: 'Call notes' })).toHaveValue(
    'Maya to confirm release date',
  )
  await button(page, 'Copy brief').click()
  await expect(page.getByText('Brief copied')).toBeVisible()
  const brief = await page.evaluate(() => navigator.clipboard.readText())
  for (const str of [
    ...areas,
    quote,
    'Waiting on us',
    'Waiting on client',
    'Maya to confirm release date',
  ])
    expect(brief).toContain(str)
  await expect(page.locator('nav [aria-current="page"]')).toHaveCount(1)
})

test('Editor filters navigation, deep links, search, schedule, item creation and client context', async ({
  page,
}) => {
  await button(page, 'Admin view').click()
  await button(page, /Editor view/).click()
  await expect(rows(page)).toHaveCount(3)
  await expect(page.getByText('Portfolio review')).toHaveCount(0)
  for (const area of areas.slice(2))
    await expect(page.getByRole('link', { name: area })).toHaveCount(0)
  await page.keyboard.press('Control+k')
  await page.getByRole('dialog').getByRole('textbox').fill('Finance')
  await expect(page.getByText('No results')).toBeVisible()
  await page.keyboard.press('Escape')
  await button(page, 'New item').click()
  await expect(
    page.getByRole('combobox', { name: 'Workspace', exact: true }).locator('option'),
  ).toHaveCount(2)
  await page.keyboard.press('Escape')
  await button(page, 'Prepare for call').click()
  await expect(page.locator('.context-line')).toHaveCount(2)
  await expect(rows(page)).toHaveCount(2)
  await page.goto('/#/finance')
  await expect(page).toHaveURL(/#\/home/)
  await expect(button(page, 'Editor view')).toBeVisible()
})

test('Create, edit, transfer, complete, reopen and undo across screens', async ({ page }) => {
  await page.keyboard.press('n')
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Title').fill('Check deliverables')
  await dialog.getByLabel('Workspace').selectOption('Sales')
  await button(page, 'Create item').click()
  await expect(rows(page)).toHaveCount(9)
  await page.getByRole('link', { name: 'Sales' }).click()
  await rows(page).filter({ hasText: 'Check deliverables' }).click()
  await button(page, 'Edit item').click()
  await dialog.getByLabel('Title').fill('Review contract')
  await button(page, 'Save changes').click()
  await button(page, 'Actions for Review contract').click()
  await button(page, 'Switch to waiting on client').click()
  await expect(rows(page).filter({ hasText: 'Review contract' })).toContainText('Waiting on client')
  await page.reload()
  await rows(page).filter({ hasText: 'Review contract' }).click()
  await button(page, 'Mark complete').click()
  await expect(rows(page).filter({ hasText: 'Review contract' })).toHaveCount(0)
  await button(page, 'Show completed items').click()
  await rows(page).filter({ hasText: 'Review contract' }).click()
  await button(page, 'Reopen item').click()
  await button(page, 'Undo').click()
  await expect(rows(page).filter({ hasText: 'Review contract' })).toHaveCount(1)
})

test('Directory, pins, notifications, search and schedule lead to the right records', async ({
  page,
}) => {
  await button(page, 'Full schedule').click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /Brand review/ })
    .click()
  await button(page, 'Open Forma brief').click()
  await page.getByRole('link', { name: 'Clients', exact: true }).first().click()
  await page.getByRole('searchbox').fill('Orbit')
  await page
    .locator('.directory')
    .getByRole('button', { name: /Orbit Labs/ })
    .click()
  await button(page, 'Pin client').click()
  await expect(page.getByRole('link', { name: 'Orbit Labs' })).toBeVisible()
  await button(page, /Notifications/).click()
  await button(page, 'Mark all as read').click()
  await button(page, /Maya Chen sent/).click()
  await expect(page.getByRole('heading', { name: 'Northstar', exact: true })).toBeVisible()
  await page.keyboard.press('/')
  await page.getByRole('dialog').getByRole('textbox').fill('shortlist')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toContainText('Review designer shortlist')
})

test('Design system contains the eight live examples and reset restores the demo', async ({
  page,
}) => {
  await page.getByRole('link', { name: 'Design system' }).click()
  await expect(page.locator('.examples > .card > h3')).toHaveCount(8)
  await page.getByPlaceholder('Enter a project name').fill('Sample project')
  await page.locator('.examples .row-link').click()
  await expect(page.locator('.examples .row-link')).toContainText('Completed')
  await page.getByRole('link', { name: 'Settings' }).click()
  await button(page, /Editor view/).click()
  await button(page, 'Reset sample data').click()
  await button(page, 'Reset workspace').click()
  await expect(button(page, 'Admin view')).toBeVisible()
  await expect(rows(page)).toHaveCount(8)
})

test('Phone keeps both messages visible and navigation usable', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 })
  await expect(page.getByText(quote, { exact: false })).toBeInViewport({ ratio: 1 })
  await button(page, 'Prepare for call').click()
  await expect(page.locator('.last-message blockquote')).toBeInViewport({ ratio: 1 })
  await button(page, 'Open navigation').click()
  await page.getByRole('dialog').getByRole('link', { name: 'Projects' }).click()
  await expect(page.getByRole('heading', { name: 'Projects' })).toBeVisible()
  for (const path of [
    'home',
    'clients',
    'clients/northstar',
    'projects',
    'finance',
    'hiring',
    'sales',
    'settings',
    'design-system',
  ]) {
    await page.goto('/#/' + path)
    await expect(page).toHaveTitle(
      new RegExp(path.split('/').pop()!.replace('-', ' ') + ' · Daymark', 'i'),
    )
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    )
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      path,
    ).toBeLessThanOrEqual(360)
  }
})

test('Copy fallback and print include every open action even when the list is filtered', async ({
  page,
}) => {
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }))
  await button(page, 'Prepare for call').click()
  await button(page, 'Waiting on client 2').click()
  await expect(rows(page)).toHaveCount(2)
  await button(page, 'Copy brief').click()
  const preview = page.getByRole('textbox', { name: 'Select and copy your brief' })
  await expect(preview).toHaveValue(/Share revised homepage designs/)
  await expect(preview).toHaveValue(/Approve invoice #1045/)
  await button(page, 'Close preview').click()
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('.print-only > div')).toHaveCount(5)
  await expect(page.locator('.print-only')).toBeVisible()
  await expect(page.locator('.work-list')).toBeHidden()
})
