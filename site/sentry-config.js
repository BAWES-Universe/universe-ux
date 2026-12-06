// Error monitoring for the viewer, through Sentry's Loader Script.
// Telemetry is on (6 Dec 2026): this file adds the loader script only when shouldLoadTelemetry() says yes (bottom of the file).
// window.sentryOnLoad is defined first, because the loader calls it once the SDK has arrived.
// Nothing here is a secret: the key in the loader address is a public, send-only key.
// If the loader is blocked (an ad blocker, no network) the viewer works the same, it is just not monitored.
window.sentryOnLoad = function () {
  // Everything Sentry is about to send goes through clean(): every text in it loses any query, and a page route
  // keeps only its first part (#/search, #/r), so neither what was searched for nor which record was opened leaves the page.
  var clean = function (s) {
    return String(s).replace(/#\/([^\s?#\/"'\\]*)[^\s"'\\]*/g, '#/$1').replace(/([\w.\/-])\?[^\s"'#\\]+/g, '$1');
  };
  var deep = function (v, depth) {
    if (typeof v === 'string') return clean(v);
    if (!v || typeof v !== 'object' || depth > 10) return v;
    for (var k of Object.keys(v)) v[k] = deep(v[k], depth + 1);
    return v;
  };
  // Tracing needs the tracing bundle, which the loader fetches only when Tracing is on in the project's loader settings.
  // With that bundle, add the page-load and navigation tracing explicitly; with an errors-only bundle the function is
  // missing, nothing is added, and the viewer sends errors (and logs, if that bundle has them) without traces.
  var integrations = [];
  if (typeof window.Sentry.browserTracingIntegration === 'function') {
    integrations.push(window.Sentry.browserTracingIntegration({ enableInp: true }));
  }
  window.Sentry.init({
    // The loader supplies the key. Replay stays off (it is not selected in the project's loader settings).
    integrations: integrations,
    sendDefaultPii: false,
    tracesSampleRate: 1.0,
    tracePropagationTargets: [], // never add tracing headers to a request: the viewer only talks to itself
    enableLogs: true,
    beforeBreadcrumb: function (b) {
      // Console text and typed input could hold anything a person pasted into the Suggest page.
      if (b.category === 'console' || b.category === 'ui.input') return null;
      // Page changes and loads carry addresses, and a search address holds what was searched for.
      return deep(b, 0);
    },
    beforeSend: function (event) {
      delete event.user;
      if (event.request) {
        delete event.request.cookies;
        delete event.request.headers;
        delete event.request.data;
      }
      return deep(event, 0);
    },
    beforeSendTransaction: function (event) {
      // The transaction name, its spans (their descriptions and url.full) and its breadcrumbs all carry addresses.
      return deep(event, 0);
    },
    beforeSendLog: function (log) { return deep(log, 0); },
  });
};

// ---- the gate: telemetry loads only on the real site, over HTTPS, and only when it has been switched on ----
// Switched on 6 Dec 2026 (Khalid's decision). The check flag below still works for testing:
// in the browser console on https://ux.bawes.net, localStorage.setItem('ux-telemetry-check', '1').
var TELEMETRY_ON = true;
var TELEMETRY_LOADER = 'https://js.sentry-cdn.com/463b70cbc4997a93c5e501e6c2a75c04.min.js';

// host exactly ux.bawes.net, protocol https:, and either the switch is on or the check flag is set.
function shouldLoadTelemetry(hostname, protocol, on, checkFlag) {
  return hostname === 'ux.bawes.net' && protocol === 'https:' && (on === true || checkFlag === true);
}

(function () {
  if (typeof location === 'undefined' || typeof document === 'undefined') return;
  var checkFlag = false;
  try { checkFlag = localStorage.getItem('ux-telemetry-check') === '1'; } catch (e) { checkFlag = false; }
  if (!shouldLoadTelemetry(location.hostname, location.protocol, TELEMETRY_ON, checkFlag)) return;
  var s = document.createElement('script');
  s.src = TELEMETRY_LOADER;
  s.crossOrigin = 'anonymous';
  document.head.appendChild(s);
})();
