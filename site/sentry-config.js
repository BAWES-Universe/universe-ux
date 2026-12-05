// Error monitoring for the viewer, through Sentry's Loader Script (see index.html).
// This file must load BEFORE the loader, which calls window.sentryOnLoad once the SDK has arrived.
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
  window.Sentry.init({
    // The loader supplies the key. Replay stays off (it is not selected in the project's loader settings).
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
