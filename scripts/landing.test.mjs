// Run with node --test scripts/landing.test.mjs after npm run build.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../dist/public/index.html", import.meta.url), "utf8");

test("public HTML includes the product and real registration link without JS", () => {
  for (const id of ["hero-title", "product", "demo", "workspace", "how", "pricing", "faq", "contact"]) {
    assert.ok(html.includes(`id="${id}"`), id);
  }
  assert.match(html, /href="\/login\?mode=register"/);
  assert.match(html, /href="\/login"/);
  assert.doesNotMatch(html, /<script[^>]+src="[^"]*coreScene/);
});

test("canonical and structured offer match the public plan", () => {
  assert.equal(html.match(/<link rel="canonical"/g)?.length, 1);
  const data = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.ok(html.includes(`rel="canonical" href="${data.url}"`));
  assert.equal(data.offers.name, "LeadFlow Pro");
  assert.equal(data.offers.price, "197");
  assert.equal(data.offers.priceCurrency, "USD");
  assert.match(data.offers.description, /30 days free/);
});
