nspell 2.1.5 (MIT, https://github.com/wooorm/nspell), `lib/` copied as-is.
is-buffer 2.0.5 (MIT) copied as `is-buffer.js`; the one `require('is-buffer')` in
`index.js` points to it so the code loads in UXP without node_modules.
