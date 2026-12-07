// Trusted Types backstop. index.html's CSP has `require-trusted-types-for 'script'`, so
// every plain string given to innerHTML (and other HTML sinks) passes through this
// 'default' policy, which cleans it with DOMPurify (web/vendor/purify.min.js, loaded first).
// DOMPurify keeps its own built-in 'dompurify' policy for its internal parsing.
(function () {
  'use strict';
  if (!window.trustedTypes || !window.DOMPurify) return;
  const options = {
    ADD_ATTR: ['target'],
    FORBID_TAGS: ['form', 'style', 'meta', 'base', 'link'],
    RETURN_TRUSTED_TYPE: false,
  };
  // Any element that keeps a target also gets rel="noopener noreferrer".
  window.DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    if (node.hasAttribute && node.hasAttribute('target')) node.setAttribute('rel', 'noopener noreferrer');
  });
  window.trustedTypes.createPolicy('default', {
    createHTML: (s) => window.DOMPurify.sanitize(s, options),
  });
})();
