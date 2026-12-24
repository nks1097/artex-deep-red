import { createElement } from "react";

import { renderToStaticMarkup } from "react-dom/server";

import { TablePagination } from "@/components/table-pagination";
import { t } from "@/i18n";

import assert from "node:assert/strict";
import test from "node:test";

test("the table page-size combobox has a purpose-specific accessible name", () => {
  const html = renderToStaticMarkup(
    createElement(TablePagination, {
      page: 1,
      pageSize: 10,
      total: 20,
      onPageChange: () => undefined,
      onPageSizeChange: () => undefined,
    }),
  );
  const trigger = html.match(/<button\b[^>]*role="combobox"[^>]*>/)?.[0];
  assert.ok((trigger ?? "").includes(`aria-label="${t("Rows per page")}"`));
});

test("the table pagination chevrons mirror in right-to-left layouts", () => {
  const html = renderToStaticMarkup(
    createElement(TablePagination, {
      page: 1,
      pageSize: 10,
      total: 20,
      onPageChange: () => undefined,
      onPageSizeChange: () => undefined,
    }),
  );
  const prevLabel = `aria-label="${t("Previous page")}"`;
  const nextLabel = `aria-label="${t("Next page")}"`;
  const previous = html.match(new RegExp(`<button\\b[^>]*${prevLabel}[^>]*>.*?</button>`))?.[0] ?? "";
  const next = html.match(new RegExp(`<button\\b[^>]*${nextLabel}[^>]*>.*?</button>`))?.[0] ?? "";
  assert.match(previous, /rtl:rotate-180/);
  assert.match(next, /rtl:rotate-180/);
});
