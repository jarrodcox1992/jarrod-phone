// Trusted Types backstop. index.html's CSP has `require-trusted-types-for 'script'`, so
// every plain string given to innerHTML (and other HTML sinks) passes through this
// 'default' policy, which cleans it with DOMPurify (web/vendor/purify.min.js, loaded first).
// DOMPurify keeps its own built-in 'dompurify' policy for its internal parsing.
// On browsers without Trusted Types (iOS Safari, Firefox), we wrap Element.prototype.innerHTML
// so untrusted markup is still sanitized through the exact same DOMPurify rules.
(function () {
  'use strict';
  if (!window.DOMPurify) return;
  const options = {
    ADD_ATTR: ['target'],
    FORBID_TAGS: ['form', 'style', 'meta', 'base', 'link'],
    RETURN_TRUSTED_TYPE: false,
  };
  // Any element that keeps a target also gets rel="noopener noreferrer".
  window.DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    if (node.hasAttribute && node.hasAttribute('target')) node.setAttribute('rel', 'noopener noreferrer');
  });
  if (window.trustedTypes && typeof window.trustedTypes.createPolicy === 'function') {
    window.trustedTypes.createPolicy('default', {
      createHTML: (s) => window.DOMPurify.sanitize(s, options),
      createScriptURL: (url) => {
        const resolved = new URL(String(url), location.href);
        if (resolved.origin === location.origin && (resolved.pathname === '/sw.js' || resolved.pathname.endsWith('/sw.js'))) {
          return resolved.href;
        }
        throw new TypeError(`Blocked untrusted ScriptURL: ${url}`);
      },
    });
    return;
  }
  // Fallback for browsers without Trusted Types (Safari / Firefox): sanitize innerHTML writes.
  try {
    const desc = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
    if (desc && typeof desc.set === 'function' && desc.configurable) {
      Object.defineProperty(Element.prototype, 'innerHTML', {
        configurable: true,
        enumerable: desc.enumerable,
        get: desc.get,
        set(value) {
          const tag = this.tagName;
          // Never mangle <style> or <textarea> text writes
          if (tag === 'STYLE' || tag === 'TEXTAREA') return desc.set.call(this, value);
          return desc.set.call(this, window.DOMPurify.sanitize(String(value ?? ''), options));
        },
      });
    }
  } catch (e) {}
})();
