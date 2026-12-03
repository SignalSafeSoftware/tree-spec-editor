import { expect, test } from '@playwright/test';
test('gallery uses the current graph editor and keeps key renames linked', async ({ page }) => {
    await page.goto('/');
    await page.getByTitle('request', { exact: true }).click();
    await page.locator('.graph-editor-outline-choice').first().click();
    const key = page.getByRole('textbox', { name: 'Choice key', exact: true });
    await key.fill('confirm');
    await key.press('Enter');
    await expect(page.locator('.graph-editor-status-label')).toHaveText('request:confirm');
    await expect(page.locator('.graph-editor-outline-choice').first()).toHaveText('confirm');
    await page.getByRole('tab', { name: 'Source', exact: true }).click();
    const source = page.getByRole('application', {
        name: 'Scenario JSON',
        exact: true,
    });
    await expect(source).toContainText('confirm');
    const sourceText = await source.locator('.ace_content').innerText();
    await source.locator('.ace_text-input').press('x');
    await expect(source.locator('.ace_content')).toHaveText(sourceText);
    await page.setViewportSize({ width: 430, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
    );
});
test('Site appearance keeps the shared three-column layout and bounded panel scrollbars', async ({
    page,
}) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.getByTitle('request', { exact: true }).click();
    await page.getByRole('button', { name: 'Layout', exact: true }).click();
    await page.getByRole('menuitem', { name: 'Theme', exact: true }).click();
    await page.getByRole('menuitemradio', { name: 'Flatly', exact: true }).click();
    await page.getByRole('button', { name: 'Layout', exact: true }).click();
    await page.getByRole('menuitem', { name: 'Variant', exact: true }).click();
    await page.getByRole('menuitemradio', { name: 'Dark', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('data-bs-theme', 'dark');
    const widths = await page.locator('.content-editor-columns').evaluate((e) =>
        Array.from(e.children)
            .filter(
                (x) =>
                    getComputedStyle(x).display !== 'none' && x.getBoundingClientRect().width > 0,
            )
            .map((x) => x.getBoundingClientRect().width),
    );
    expect(widths).toHaveLength(3);
    expect(widths[1]! / widths[0]!).toBeCloseTo(2, 1);
    expect(widths[2]! / widths[0]!).toBeCloseTo(1, 1);
    await expect(
        page.locator('.graph-editor-workspace-sidebar .graph-editor-panel-content').first(),
    ).toHaveCSS('overflow-y', 'scroll');
    await expect(
        page.locator('.graph-editor-workspace-inspector .graph-editor-panel-content').first(),
    ).toHaveCSS('overflow-y', 'scroll');
    await expect(page.getByRole('navigation', { name: 'Project links' })).toBeVisible();
    await page.screenshot({ path: '/tmp/tree-spec-editor-gallery.png' });
});

test('the published validation cohort retains multiple responses and automatic nodes', async ({
    page,
}) => {
    await page.goto('/');
    await page.getByTitle('request', { exact: true }).click();
    await page.getByLabel('Response type', { exact: true }).selectOption('multiple');
    const answers = page
        .locator('.graph-editor-field')
        .filter({ has: page.locator('select[id^="scenario-answer-options-"]') });
    await expect(answers.locator('.select2-selection__choice')).toHaveCount(2);
    await page.getByRole('button', { name: 'Templates', exact: true }).click();
    await page.getByRole('menuitem', { name: 'Add node', exact: true }).click();
    await expect(page.getByLabel('Type', { exact: true })).toHaveValue('node');
    await page.getByLabel('Next node', { exact: true }).selectOption('request');
    await expect(page.locator('.graph-editor-edge-label').filter({ hasText: 'Next' })).toHaveText(
        'Next → request',
    );
    await expect(page.locator('.react-flow__edge')).toHaveCount(3);
    await page.getByRole('tab', { name: 'Source', exact: true }).click();
    const source = page.getByRole('application', {
        name: 'Scenario JSON',
        exact: true,
    });
    await expect(source).toContainText('wire_version');
});

test('toolbar preview counts the current choice and resets between runs', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Preview scenario', exact: true }).click();
    const dialog = page.getByRole('dialog', {
        name: 'TreeSpec graph editor',
        exact: true,
    });
    await dialog
        .getByRole('button', {
            name: 'Call the requester using a number I already trust',
            exact: true,
        })
        .click();
    await expect(dialog.getByRole('heading', { name: 'Success', exact: true })).toBeVisible();
    await expect(dialog.getByText('Safe: 1', { exact: true })).toBeVisible();
    await dialog.getByRole('button', { name: 'Restart preview', exact: true }).click();
    await expect(dialog.locator('.modal-footer').getByRole('status')).toHaveText('1/1');
    await dialog
        .getByRole('button', {
            name: 'Reply to the message and ask for payment details',
            exact: true,
        })
        .click();
    await expect(dialog.getByRole('heading', { name: 'Failed', exact: true })).toBeVisible();
    await expect(dialog.getByText('Safe: 0', { exact: true })).toBeVisible();
    await expect(dialog.getByText('Compromised: 1', { exact: true })).toBeVisible();
});
