// Colours of code in posts, for Shiki (astro.config.mjs). Few on purpose: function names, strings
// and constants get a colour; arguments, operators and comments step back. Why: docs/DECISIONS.md.
// Every colour has at least 4.5:1 contrast on --color-code-bg.
const theme = (name, type, c) => ({
  name,
  type,
  fg: c.text,
  bg: c.background,
  colors: { 'editor.foreground': c.text, 'editor.background': c.background },
  settings: [
    { settings: { foreground: c.text, background: c.background } },
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: c.quiet } },
    { scope: ['entity.name.function', 'support.function'], settings: { foreground: c.function } },
    {
      scope: ['entity.name.tag', 'support.type.property-name'],
      settings: { foreground: c.function },
    },
    // `keyword.other` is library() and function() in R
    { scope: ['keyword', 'storage'], settings: { foreground: c.function } },
    {
      scope: ['keyword.operator', 'meta.bracket', 'punctuation'],
      settings: { foreground: c.quiet },
    },
    {
      scope: ['entity.name.namespace', 'variable.parameter'],
      settings: { foreground: c.argument },
    },
    { scope: 'variable.object', settings: { foreground: c.text } },
    { scope: 'constant', settings: { foreground: c.constant } },
    { scope: ['string', 'punctuation.definition.string'], settings: { foreground: c.string } },
  ],
});

export const inkLight = theme('ink-light', 'light', {
  background: '#f5f5f3', // --color-code-bg
  text: '#111111',
  quiet: '#666666',
  argument: '#555555',
  function: '#1f5fae',
  string: '#19734a',
  constant: '#b4232a',
});

export const inkDark = theme('ink-dark', 'dark', {
  background: '#1a1a1a',
  text: '#ededed',
  quiet: '#9a9a9a',
  argument: '#a8a8a8',
  function: '#7fb4f5',
  string: '#6cc798',
  constant: '#ff8b85',
});
