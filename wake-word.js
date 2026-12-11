// Pure wake-phrase & conversation-control parser for hands-free "Hey Jarrod" voice mode.
// Shared between browser UI (phone.js), backend (main.js), and Node tests (test_wake_word.js).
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
  const END_CONVO_RE = new RegExp(
    `^(?:bye|goodbye|good\\s+bye|see\\s+ya|see\\s+you|that'?s\\s+all|that'?s\\s+it|i'?m\\s+done|all\\s+done|done|stop\\s+talking|end\\s+(?:chat|conversation)|go\\s+to\\s+sleep|thanks?(?:\\s+you)?(?:\\s+${NAME})?(?:\\s+agent)?|thank\\s+you(?:\\s+${NAME})?(?:\\s+agent)?|bye\\s+${NAME}(?:\\s+agent)?)[\\s,.!?]*$`,
    'i'
  );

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

  function isEndConversationPhrase(raw) {
    const t = String(raw || '').trim();
    return CANCEL_RE.test(t) || END_CONVO_RE.test(t);
  }

  return { parseWakePhrase, isCancelPhrase, isEndConversationPhrase, WAKE_RE };
});
