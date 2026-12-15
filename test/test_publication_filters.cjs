const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");

const script = readFileSync(
  require.resolve("../assets/js/bibsearch.js"),
  "utf8",
);

function paper(dataset, citations) {
  // A citation key can contain a year different from the publication year.
  const textContent = Object.values(dataset).join(" ") + " @article{Li2024}";
  const entry = {
    id: dataset.alias,
    dataset,
    textContent,
    querySelector: (selector) => ({
      textContent:
        selector === ".citation-btn strong"
          ? citations
          : "Evolutionary multitasking",
    }),
    querySelectorAll: () => [],
    scrollIntoView() {},
  };
  return { textContent, querySelector: () => entry, alias: dataset.alias };
}

function library(query = "") {
  // Appending nodes moves them between lists, keeping identity and event handlers.
  const groups = new Set();
  function group(year, ...children) {
    groups.add({
      children,
      previousElementSibling: { year },
      parentElement: {
        append(heading, list) {
          assert.equal(heading, list.previousElementSibling);
          groups.delete(list);
          groups.add(list);
        },
      },
      append(...items) {
        for (const group of groups)
          group.children = group.children.filter((row) => !items.includes(row));
        this.children.push(...items);
      },
      querySelector() {
        return this.children.find((row) => !row.hidden);
      },
    });
  }
  group(
    "2026",
    paper(
      {
        year: "2026",
        month: "Jul",
        venue: "ICML",
        topics: "mt rl",
        alias: "MES-RET",
        authors: "Yew-Soon Ong",
      },
      "9",
    ),
    paper(
      {
        year: "2026",
        month: "Sep",
        venue: "TELO",
        topics: "mt",
        alias: "MToP",
      },
      "9",
    ),
  );
  group(
    "2024",
    paper(
      {
        year: "2024",
        month: "Jul",
        venue: "GECCO",
        topics: "mt",
        alias: "MTEA-D-TSD",
      },
      "105",
    ),
  );

  const window = new EventTarget();
  const form = new EventTarget();
  const location = new URL(query, "https://example.org/publications/");
  const fields = {
    "publication-filters": form,
    bibsearch: Object.assign(new EventTarget(), { focus() {} }),
    "pub-year": { add() {} },
    "pub-venue": { add() {} },
    "pub-topic": { options: [{ value: "rl", text: "Reinforcement learning" }] },
    "pub-sort": {},
    "pub-count": {},
    "pub-empty": {},
  };
  const navigate = (state, title, url) => (location.href = url.href);
  runInNewContext(script, {
    Event,
    window,
    document: {
      getElementById: (id) =>
        fields[id] ||
        [...groups]
          .flatMap((list) => list.children)
          .find((row) => row.alias === id),
      querySelectorAll: () => groups,
    },
    Option: class {},
    URL,
    URLSearchParams,
    location,
    history: { pushState: navigate, replaceState: navigate },
  });
  return {
    location,
    get visible() {
      const visible = [...groups].flatMap((list) =>
        list.hidden ? [] : list.children.filter((row) => !row.hidden),
      );
      assert.equal(fields["pub-empty"].hidden, visible.length > 0);
      return visible.map((row) => row.alias);
    },
    get years() {
      return [...groups]
        .map((list) => list.previousElementSibling)
        .filter((heading) => !heading.hidden)
        .map((heading) => heading.year);
    },
    change(name, value) {
      fields["pub-" + name].value = value;
      form.dispatchEvent(new Event("change"));
    },
    reset: () => form.dispatchEvent(new Event("reset")),
    restore(url) {
      location.href = url;
      window.dispatchEvent(new Event("popstate"));
    },
  };
}

const matches = (query) => library(query).visible;

test("search ignores hidden citation years and combines metadata fields", () => {
  assert.deepEqual(matches(""), ["MES-RET", "MToP", "MTEA-D-TSD"]);
  assert.deepEqual(matches("?q=2024"), ["MTEA-D-TSD"]);
  assert.deepEqual(matches("?q=iCmL+2026"), ["MES-RET"]);
  assert.deepEqual(matches("?q=reinforcement+learning"), ["MES-RET"]);
  assert.deepEqual(matches("#ong%20mes-ret"), ["MES-RET"]);
});

test("year, venue and topic restrictions apply together", () => {
  assert.deepEqual(matches("?year=2026&venue=ICML&topic=rl"), ["MES-RET"]);
  assert.deepEqual(matches("?year=2024&venue=ICML"), []);
  assert.deepEqual(matches("?venue=GECCO&topic=rl"), []);
});

test("date sorts order both years and months, independently of paper numbers", () => {
  const page = library("?sort=oldest");
  assert.deepEqual(page.visible, ["MTEA-D-TSD", "MES-RET", "MToP"]);
  assert.deepEqual(page.years, ["2024", "2026"]);
  page.change("sort", "newest");
  assert.deepEqual(page.visible, ["MToP", "MES-RET", "MTEA-D-TSD"]);
  assert.deepEqual(page.years, ["2026", "2024"]);
  page.change("year", "2026");
  assert.deepEqual(page.visible, ["MToP", "MES-RET"]);
  assert.deepEqual(page.years, ["2026"]);
});

test("citations use one list with stable ties, and history and reset restore groups", () => {
  const page = library("?topic=mt&sort=newest");
  const previous = page.location.href;
  page.change("sort", "citations");
  assert.equal(page.location.search, "?topic=mt&sort=citations");
  assert.deepEqual(page.visible, ["MTEA-D-TSD", "MES-RET", "MToP"]);
  assert.deepEqual(page.years, []);
  page.change("year", "2026");
  assert.deepEqual(page.visible, ["MES-RET", "MToP"]);
  assert.deepEqual(page.years, []);
  page.restore(previous);
  assert.deepEqual(page.visible, ["MToP", "MES-RET", "MTEA-D-TSD"]);
  assert.deepEqual(page.years, ["2026", "2024"]);
  page.change("sort", "citations");
  page.reset();
  assert.equal(page.location.search, "");
  assert.deepEqual(page.visible, ["MES-RET", "MToP", "MTEA-D-TSD"]);
  assert.deepEqual(page.years, ["2026", "2024"]);
});

test("an anchor reveals a filtered paper without discarding its sort order", () => {
  const page = library("?year=2026&sort=citations#MTEA-D-TSD");
  assert.equal(page.location.search, "?sort=citations");
  assert.equal(page.location.hash, "#MTEA-D-TSD");
  assert.deepEqual(page.visible, ["MTEA-D-TSD", "MES-RET", "MToP"]);
  assert.deepEqual(page.years, []);
});
