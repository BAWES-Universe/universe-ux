// Error monitoring for the viewer, through Sentry's Loader Script (see index.html).
// This file must load BEFORE the loader, which calls window.sentryOnLoad once the SDK has arrived.
// Nothing here is a secret: the key in the loader address is a public, send-only key.
// If the loader is blocked (an ad blocker, no network) the viewer works the same, it is just not monitored.
window.sentryOnLoad = function () {
  var drop = function (s) { return String(s || '').split('?')[0]; }; // addresses lose any query, so nothing typed or chosen leaves the page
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
      if (b.data) {
        for (var k of ['from', 'to', 'url']) if (typeof b.data[k] === 'string') b.data[k] = drop(b.data[k]);
      }
      return b;
    },
    beforeSend: function (event) {
      delete event.user;
      if (event.request) {
        delete event.request.cookies;
        delete event.request.headers;
        delete event.request.data;
        if (event.request.url) event.request.url = drop(event.request.url);
      }
      return event;
    },
    beforeSendTransaction: function (event) {
      if (event.request && event.request.url) event.request.url = drop(event.request.url);
      return event;
    },
  });
};
