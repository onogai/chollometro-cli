import test from "node:test";
import assert from "node:assert/strict";

import { parseSearchResults } from "../src/lib/search.js";
import { searchResultsToToon } from "../src/lib/toon.js";

test("search: reads publishedAt from embedded thread data for JSON and TOON", () => {
  const timestamp = 1794140981;
  const data = JSON.stringify({
    name: "ThreadMainListItemNormalizer",
    props: {
      thread: {
        threadId: 2059530,
        title: "Dreame L40 Ultra",
        price: 299,
        temperature: 135,
        publishedAt: timestamp,
      },
    },
  });
  const items = parseSearchResults(`<div data-vue3='${data}'></div>`);

  assert.equal(items.length, 1);
  assert.equal(items[0].publishedAt, timestamp);
  assert.equal(JSON.parse(JSON.stringify(items))[0].publishedAt, timestamp);
  assert.match(searchResultsToToon(items, "dreame"), /\|2026-11-08T\d{2}:\d{2}:\d{2}Z/);
});

test("search: missing or invalid publishedAt does not break embedded data", () => {
  const html = [undefined, "not-a-date", 1e30].map((publishedAt, index) => {
    const data = JSON.stringify({
      name: "ThreadMainListItemNormalizer",
      props: { thread: { threadId: index + 1, title: "Dreame", publishedAt } },
    });
    return `<div data-vue3='${data}'></div>`;
  }).join("");
  const items = parseSearchResults(html);

  assert.equal(items.length, 3);
  assert.equal(items[0].publishedAt, undefined);
  assert.equal(items[1].publishedAt, undefined);
  assert.equal(items[2].publishedAt, undefined);
  assert.ok(!JSON.stringify(items).includes("publishedAt"));
  assert.ok(searchResultsToToon(items, "dreame").split("\n").slice(1).every((line) => line.endsWith("|-")));
});

test("search: HTML fallback reads an explicit date and tolerates a missing date", () => {
  const html = `
    <article id="thread_10">
      <a class="thread-title" title="Dreame L40 Ultra" href="/ofertas/dreame-10"></a>
      <time datetime="2026-11-08T12:00:00Z"></time>
    </article>
    <article id="thread_11">
      <a class="thread-title" title="Dreame L40 Ultra A" href="/ofertas/dreame-11"></a>
    </article>
  `;
  const items = parseSearchResults(html);

  assert.equal(items.length, 2);
  assert.equal(items[0].publishedAt, Date.parse("2026-11-08T12:00:00Z") / 1000);
  assert.equal(items[1].publishedAt, undefined);
  assert.match(searchResultsToToon(items, "dreame"), /\|2026-11-08T12:00:00Z/);
});
