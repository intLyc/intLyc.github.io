const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");

const filter = readFileSync(
  require.resolve("../_includes/plugins/visitor-filter.js"),
  "utf8",
);
const counter = readFileSync(require.resolve("../assets/js/count.js"), "utf8");

// Execute the site's filter together with the vendored counter, entirely offline.
function visit({
  userAgent = "Mozilla/5.0 (Macintosh) Version/27.0 Safari/605.1.15",
  width = 1440,
  referrer = "",
  webdriver = false,
  path = "/",
  storage = new Map(),
} = {}) {
  const sent = [];
  const context = {
    location: new URL(path, "https://intlyc.github.io/"),
    screen: { width },
    document: {
      referrer,
      body: {},
      querySelector: (s) =>
        s === "script[data-goatcounter]"
          ? { dataset: { goatcounter: "https://example.org/count" } }
          : null,
      querySelectorAll: () => [],
    },
    navigator: {
      userAgent,
      webdriver,
      sendBeacon: (url) => sent.push(url),
    },
    localStorage: {
      getItem: (key) => storage.get(key),
      setItem: (key, value) => storage.set(key, value),
      removeItem: (key) => storage.delete(key),
    },
    alert() {},
  };
  context.window = context.parent = context;
  runInNewContext(filter, context);
  runInNewContext(counter, context);
  return sent.length;
}

const oldChrome = {
  userAgent: "Mozilla/5.0 (Windows NT 6.1) Chrome/83.0.4103.61 Safari/537.36",
  width: 1024,
};
const edge = {
  userAgent:
    "Mozilla/5.0 (Windows NT 10.0) Chrome/42.0 Safari/537.36 Edge/12.246",
  width: 800,
};
const bing = {
  userAgent: "Mozilla/5.0 (Windows NT 10.0) Chrome/117.0.0.0 Safari/537.36",
  referrer: "https://bing.com/",
  width: 800,
};

test("skip complete recurring profiles on every page", () => {
  for (const profile of [oldChrome, edge, bing]) {
    for (const path of ["/", "/publications/", "/repositories/"]) {
      assert.equal(visit({ ...profile, path }), 0);
    }
    assert.equal(visit({ ...profile, width: 1920 }), 1);
    assert.equal(visit({ ...profile, referrer: "https://github.com/" }), 1);
  }
});

test("retain readers with similar devices, browsers or referrers", () => {
  assert.equal(visit(), 1);
  assert.equal(
    visit({ width: 393, userAgent: "iPhone Version/27.0 Safari/604.1" }),
    1,
  );
  assert.equal(
    visit({ ...oldChrome, userAgent: "Windows NT 10.0 Chrome/83.0" }),
    1,
  );
  assert.equal(visit({ ...edge, userAgent: "Windows NT 10.0 Edge/120.0" }), 1);
  assert.equal(visit({ ...bing, userAgent: bing.userAgent + " Edg/117.0" }), 1);
  assert.equal(
    visit({ ...bing, referrer: "https://bing.com.example.org/" }),
    1,
  );
  assert.equal(visit({ ...bing, referrer: "" }), 1);
});

test("skip explicit automation without affecting ordinary Chrome", () => {
  assert.equal(visit({ webdriver: true }), 0);
  for (const userAgent of [
    "Googlebot/2.1",
    "ExampleCrawler/1",
    "HeadlessChrome/150.0",
    "Chrome-Lighthouse",
  ]) {
    assert.equal(visit({ userAgent }), 0);
  }
  assert.equal(
    visit({ userAgent: "Windows NT 10.0 Chrome/150.0", width: 800 }),
    1,
  );
});

test("a browser opt-out survives navigation and is independent of the filter", () => {
  const storage = new Map();
  assert.equal(
    visit({ ...oldChrome, storage, path: "/#toggle-goatcounter" }),
    0,
  );
  assert.equal(storage.get("skipgc"), "t");
  assert.equal(visit({ storage }), 0);
  assert.equal(visit({ storage, path: "/publications/" }), 0);
  assert.equal(visit(), 1);
});
