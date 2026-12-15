(() => {
  const form = document.getElementById("publication-filters");
  if (!form) return;

  const q = document.getElementById("bibsearch");
  const year = document.getElementById("pub-year");
  const venue = document.getElementById("pub-venue");
  const topic = document.getElementById("pub-topic");
  const sort = document.getElementById("pub-sort");
  const filters = { q, year, venue, topic };
  const fields = { ...filters, sort };
  const count = document.getElementById("pub-count");
  const empty = document.getElementById("pub-empty");
  const topicNames = new Map(
    Array.from(topic.options, (option) => [option.value, option.text]),
  );
  const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

  // Index only publication metadata. Hidden BibTeX can contain unrelated years.
  function indexPaper(item) {
    const entry = item.querySelector(".publication-entry");
    const { year, venue, authors, alias, topics = "" } = entry.dataset;
    const month = months.indexOf(entry.dataset.month);
    const citations = Number(
      entry
        .querySelector(".citation-btn strong")
        ?.textContent.replaceAll(",", "") ?? -1,
    );
    const tags = topics.split(/\s+/).filter(Boolean);
    const text = [
      entry.querySelector(".title").textContent,
      ...Array.from(
        entry.querySelectorAll(".periodical, .paper-note"),
        (node) => node.textContent,
      ),
      authors,
      year,
      venue,
      alias,
      topics,
      ...tags.map((tag) => topicNames.get(tag)),
    ]
      .join(" ")
      .toLowerCase();
    return { item, entry, year, month, citations, venue, tags, text };
  }

  // Keep the original groups and nodes so sorting preserves paper links and listeners.
  const groups = Array.from(
    document.querySelectorAll(".publications ol.bibliography"),
    (list) => ({
      list,
      heading: list.previousElementSibling,
      papers: Array.from(list.children, indexPaper),
    }),
  );
  const records = groups.flatMap((group) => group.papers);

  const values = (key) =>
    [...new Set(records.map((record) => record[key]).filter(Boolean))].sort();
  for (const value of values("year").reverse())
    year.add(new Option(value, value));
  for (const value of values("venue")) venue.add(new Option(value, value));

  let currentSort = "";
  function arrange() {
    if (currentSort === sort.value || !groups.length) return;
    currentSort = sort.value;
    if (currentSort === "citations") {
      const ranked = [...records].sort((a, b) => b.citations - a.citations);
      groups[0].list.append(...ranked.map((paper) => paper.item));
      return;
    }

    // Jekyll renders years newest first, with a curated order inside each year.
    const oldest = currentSort === "oldest";
    const years = oldest ? [...groups].reverse() : groups;
    for (const { list, heading, papers } of years) {
      const ordered = currentSort
        ? [...papers].sort((a, b) =>
            oldest ? a.month - b.month : b.month - a.month,
          )
        : papers;
      list.append(...ordered.map((paper) => paper.item));
      list.parentElement.append(heading, list);
    }
  }

  function render() {
    arrange();
    const terms = q.value.toLowerCase().split(/\s+/).filter(Boolean);
    let visible = 0;
    for (const record of records) {
      const matches =
        (!year.value || year.value === record.year) &&
        (!venue.value || venue.value === record.venue) &&
        (!topic.value || record.tags.includes(topic.value)) &&
        terms.every((term) => record.text.includes(term));
      record.item.hidden = !matches;
      if (matches) visible++;
    }
    for (const { list, heading } of groups) {
      list.hidden = !list.querySelector(":scope > li:not([hidden])");
      heading.hidden = list.hidden || sort.value === "citations";
    }
    const total = records.length;
    const label = total === 1 ? "1 publication" : `${total} publications`;
    count.textContent = visible === total ? label : `${visible} of ${label}`;
    empty.hidden = visible !== 0;
    // Let the theme recalculate the reading progress bar for the shorter list.
    window.dispatchEvent(new Event("resize"));
  }

  // One history entry per typing session, plus one for each filter change.
  let typing = false;
  function syncUrl(replace = false, keepAnchor = false) {
    const url = new URL(location.href);
    if (!keepAnchor) url.hash = "";
    for (const [name, field] of Object.entries(fields)) {
      const value = field.value.trim();
      if (value) url.searchParams.set(name, value);
      else url.searchParams.delete(name);
    }
    if (url.href === location.href) return;
    if (replace) history.replaceState(null, "", url);
    else history.pushState(null, "", url);
  }

  function update(replace = false) {
    render();
    syncUrl(replace);
  }

  function restore() {
    typing = false;
    const params = new URLSearchParams(location.search);
    for (const [name, field] of Object.entries(fields)) {
      field.value = params.get(name) || "";
      if (field.selectedIndex === -1) field.selectedIndex = 0;
    }

    // The old search used #terms. Actual publication IDs remain native anchors.
    let hash = location.hash.slice(1);
    try {
      hash = decodeURIComponent(hash);
    } catch {
      // A literal percent sign is also a valid search term.
    }
    const anchor = records.find((record) => record.entry.id === hash);
    if (hash && !document.getElementById(hash)) q.value = hash;
    render();
    if (anchor) {
      if (anchor.item.hidden) {
        for (const field of Object.values(filters)) field.value = "";
        render();
        syncUrl(true, true);
      }
      anchor.entry.scrollIntoView();
    }
  }

  q.addEventListener("input", () => {
    update(typing);
    typing = true;
  });
  form.addEventListener("change", (event) => {
    typing = false;
    if (event.target !== q) update();
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    typing = false;
  });
  form.addEventListener("reset", (event) => {
    event.preventDefault();
    typing = false;
    for (const field of Object.values(fields)) field.value = "";
    update();
    q.focus();
  });
  window.addEventListener("popstate", restore);
  window.addEventListener("hashchange", restore);
  form.hidden = false;
  restore();
})();
