---
layout: page
permalink: /publications/
title: Publications
og_image: /assets/share/publications.png
description: First- and corresponding-author papers.
nav: true
nav_order: 2
---

<div class="paper-library">
  <a class="scholar-link" href="https://scholar.google.com/citations?user={{ site.data.socials.scholar_userid }}">
    {% include icon.liquid name='scholar' %} Full list on Google Scholar {% include icon.liquid name='arrow-up-right' %}
  </a>

  <form id="publication-filters" role="search" aria-label="Filter publications" autocomplete="off" hidden>
    <div class="filter-fields">
      <label class="publication-search">
        {% include icon.liquid name='search' %}
        <input id="bibsearch" type="search" aria-label="Search papers" placeholder="Search titles, authors or keywords" spellcheck="false">
      </label>
      <label>
        <select id="pub-year" aria-label="Publication year">
          <option value="">All years</option>
        </select>
        {% include icon.liquid name='chevron' %}
      </label>
      <label>
        <select id="pub-venue" aria-label="Journal or conference">
          <option value="">All venues</option>
        </select>
        {% include icon.liquid name='chevron' %}
      </label>
      <label class="topic-filter">
        <select id="pub-topic" aria-label="Research topic">
          <option value="">All research topics</option>
          {% for topic in site.data.research.topics %}
            <option value="{{ topic.slug }}">{{ topic.title }}</option>
          {% endfor %}
        </select>
        {% include icon.liquid name='chevron' %}
      </label>
    </div>
    <div class="filter-status">
      <span id="pub-count" role="status" aria-live="polite"></span>
      <label class="publication-sort">
        Sort by
        <select id="pub-sort" aria-label="Sort publications by">
          <option value="">Default order</option>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="citations">Most cited</option>
        </select>
        {% include icon.liquid name='chevron' %}
      </label>
      <button type="reset">{% include icon.liquid name='reset' %} Reset filters</button>
    </div>
  </form>

  <p id="pub-empty" hidden>No publications match these filters. Try a different keyword or reset the filters.</p>

  <div class="publications">
    {% bibliography %}
  </div>

  <dialog id="diagram-viewer" aria-labelledby="diagram-name" aria-describedby="diagram-caption">
    <div class="diagram-heading">
      <h2 id="diagram-name"></h2>
      <form method="dialog">
        <button type="submit" aria-label="Close diagram" autofocus>&times;</button>
      </form>
    </div>
    <img width="180" height="100" alt="">
    <p id="diagram-caption"></p>
  </dialog>
</div>

<script defer src="{{ '/assets/js/paper-diagrams.js' | relative_url | bust_file_cache }}"></script>
<script defer src="{{ '/assets/js/bibsearch.js' | relative_url | bust_file_cache }}"></script>
<script defer src="{{ '/assets/js/bibtex-copy.js' | relative_url | bust_file_cache }}"></script>
