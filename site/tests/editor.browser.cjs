async (page) => {
  await page.unroute('**/*');
  await page.context().unroute('**/*');
  await page.context().route('**/*', route => {
    const url = new URL(route.request().url());
    return url.hostname === '127.0.0.1' ? route.continue() : route.abort();
  });
  await page.goto('http://127.0.0.1:4517/tests/editor-fixture.html');
  const editor = page.getByRole('textbox', { name: 'Markdown source' });
  await editor.waitFor();
  const doc = '# [Guide](https://example.invalid)\n\n## <em>Guide</em>\n\n# Guide\n\nSetext\n======\n\n> ## Nested';
  await editor.fill(doc);
  await page.getByRole('button', { name: 'toc', exact: true }).click();
  await page.waitForFunction(() => document.querySelector('.md-prose #nested'));
  const links = await page.locator('.md-toc a').evaluateAll(anchors => anchors.map(a => ({
    label: a.textContent, hash: a.hash,
    target: document.querySelector('.md-prose')?.querySelector(a.hash)?.textContent,
  })));
  if (links.length !== 5 || links.some(a => !a.target || !a.target.endsWith(a.label))) throw new Error(`TOC mismatch: ${JSON.stringify(links)}`);
  await page.locator('.md-toc a').nth(1).click();
  if (!page.url().endsWith('#guide-1')) throw new Error('TOC click did not navigate to heading');
  for (const key of ['Tab', 'Shift+Tab']) {
    await editor.focus();
    await editor.press(key);
    const focused = await editor.evaluate(el => el === document.activeElement);
    const value = await editor.inputValue();
    if (focused || value !== doc) throw new Error(`${key} trapped focus or changed document: focused=${focused}, unchanged=${value === doc}`);
  }
  await editor.fill('# Tasks\n\n- [x] Write accessible text\n- [ ] Review preview');
  await page.getByRole('checkbox', { name: 'Write accessible text', exact: true }).waitFor();
  await page.getByRole('checkbox', { name: 'Review preview', exact: true }).waitFor();
  if (await page.locator('.md-prose h1').textContent() !== '#Tasks') throw new Error('Document heading semantics changed');
  return { toc: links, tabNavigation: 'pass', textPreserved: true, taskNames: 'pass' };
}
