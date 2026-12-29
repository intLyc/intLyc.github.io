// Run before the asynchronous counter. Leave its browser opt-out available.
(function () {
  var ua = navigator.userAgent || "";
  var knownAgents =
    /\b(?:HeadlessChrome|PhantomJS|Chrome-Lighthouse|Google-InspectionTool|facebookexternalhit|ChatGPT-User|AdsBot-Google|Googlebot|bingbot)\b/i;
  var automated =
    navigator.webdriver === true ||
    knownAgents.test(ua) ||
    /\b[\w.-]*(?:bot|crawler|spider)\//i.test(ua);

  // Match complete recurring combinations. Any one signal is common on its own.
  var width = window.screen.width;
  var ref = document.referrer;
  var win10 = /\bWindows NT 10\.0\b/.test(ua);
  var chrome = /\b(?:Edg|Edge|OPR|Vivaldi|YaBrowser)\//.test(ua)
    ? null
    : /\bChrome\/(\d+)\./.exec(ua);
  var version = chrome && chrome[1];
  var recurring =
    (width === 1024 &&
      !ref &&
      version === "83" &&
      /\bWindows NT 6\.1\b/.test(ua)) ||
    (width === 800 && !ref && win10 && /\bEdge\/12\./.test(ua)) ||
    (width === 800 &&
      win10 &&
      version === "117" &&
      /^https?:\/\/bing\.com(?:\/|$)/i.test(ref));

  if (automated || recurring) {
    window.goatcounter = window.goatcounter || {};
    window.goatcounter.no_onload = true;
  }
})();
