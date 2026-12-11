// Pure wake-phrase parser for hands-free "Hey Jarrod" / "Hey Jarrod Agent" voice activation.
// Shared between browser UI (phone.js) and Node unit tests (test_wake_word.js).
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof root !== 'undefined') root.JarrodWakeWord = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  // Common English ASR phonetic spellings of "Jarrod" on Android/Chrome SpeechRecognition.
  const GREETING = '(?:hey|ok|okay|hi|yo|hello)';
  const NAME = '(?:jarrod|jared|jarred|jarod|jerrad|jerrod|gerard|gerrard|garrett|jarad|gerad)';
  // Greedy prefix ensures Android Chrome duplicate continuous transcripts ("hey jarrod hey jarrod ...")
  // match the latest wake phrase and extract only the actual spoken command.
  const WAKE_RE = new RegExp(`^(?:[\\s\\S]*\\b)?(${GREETING}[\\s,]+${NAME}(?:[\\s,]+agent)?)\\b[\\s,.:;!?\\u2013\\u2014-]*([\\s\\S]*)$`, 'i');
  const CANCEL_RE = /^(?:cancel|never\s*mind|nevermind|stop\s+listening|forget\s+it|dismiss)[\s.!?]*$/i;

  function parseWakePhrase(raw) {
    const text = String(raw || '').replace(/\s+/g, ' ').trim();
    if (!text) return { matched: false, wakePhrase: '', command: '' };
    const m = text.match(WAKE_RE);
    if (!m) return { matched: false, wakePhrase: '', command: '' };
    const wakePhrase = m[1].replace(/\s+/g, ' ').trim();
    const command = (m[2] || '').replace(/^[\s,.:;!?\u2013\u2014-]+/, '').trim();
    return { matched: true, wakePhrase, command };
  }

  function isCancelPhrase(raw) {
    return CANCEL_RE.test(String(raw || '').trim());
  }

  return { parseWakePhrase, isCancelPhrase, WAKE_RE };
});
