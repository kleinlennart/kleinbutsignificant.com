// Lines up numbers on the decimal point in right-aligned table columns: 0.20 above 0.006 gets
// invisible spaces as wide as the missing digits. Needs digits of equal width (`tabular-nums` in
// src/styles/prose.css).
import { visit } from 'unist-util-visit';

const NUMBER = /^[-−]?[\d,]*\d(?:\.(\d+))?$/;
const FIGURE_SPACE = '\u2007'; // as wide as a digit
const PUNCTUATION_SPACE = '\u2008'; // as wide as a point

/** Text without raw HTML tags, such as the <span class="num"> around computed numbers. */
const toString = (node) =>
  node.type === 'raw' ? '' : (node.value ?? (node.children ?? []).map(toString).join(''));

export default function rehypeDecimalAlign() {
  return (tree) => {
    visit(tree, 'element', (table) => {
      if (table.tagName !== 'table') return;
      const columns = []; // numbers by column: the cell and how many decimals it has
      visit(table, 'element', (row) => {
        if (row.tagName !== 'tr') return;
        const cells = row.children.filter((c) => c.type === 'element');
        cells.forEach((cell, i) => {
          if (cell.tagName !== 'td' || cell.properties?.align !== 'right') return;
          const number = toString(cell).trim().match(NUMBER);
          if (number) (columns[i] ??= []).push({ cell, decimals: number[1]?.length ?? 0 });
        });
      });
      for (const column of columns.filter(Boolean)) {
        const most = Math.max(...column.map((c) => c.decimals));
        for (const { cell, decimals } of column) {
          if (decimals === most) continue;
          const point = decimals ? '' : PUNCTUATION_SPACE;
          const value = point + FIGURE_SPACE.repeat(most - decimals);
          cell.children.push({ type: 'text', value });
        }
      }
    });
  };
}
