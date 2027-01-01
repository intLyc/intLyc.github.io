---
layout: page
permalink: /repositories/
title: Repositories
og_image: /assets/share/repositories.png
description: Open-source software and benchmarks for evolutionary optimization.
nav: true
nav_order: 4
---

{% assign owner = site.data.socials.github_username %}
{% assign profile = 'https://github.com/' | append: owner %}
{% assign github = site.data.github %}

<div class="repositories">
  {% for group in site.data.repositories.groups %}
    <section class="repo-group{% if group.featured %} repo-featured{% endif %}">
      <div class="repo-heading">
        <h2>{{ group.title }}</h2>
        {% if group.featured %}
          <div class="repo-overview">
            {% if github.total_stars != nil %}
              <span>{% include icon.liquid name='star' %} {{ github.total_stars }} stars across {{ github.metadata.repository_count }} repositories</span>
            {% endif %}
            <a href="{{ profile }}">@{{ owner }} {% include icon.liquid name='arrow-up-right' %}</a>
          </div>
        {% endif %}
      </div>
      <div class="repo-grid">
        {% for project in group.projects %}
          {% assign stats = github.repositories[project.name] %}
          {% assign default_languages = stats.language | split: ',' %}
          {% assign languages = project.languages | default: default_languages %}
          {% assign paper = site.data.research.papers[project.paper] %}
          {% assign illustration = paper.illustration | default: project.illustration %}
          {% assign label = project.label | default: project.name %}
          {% assign code_url = profile | append: '/' | append: project.name %}
          <article class="repo-card" id="{{ project.name }}">
            <div class="repo-summary">
              <div>
                <h3>{{ label }}</h3>
                <p>{{ project.description }}</p>
              </div>
              {% if illustration and illustration != empty %}
                <img src="{{ illustration | prepend: '/assets/img/' | relative_url }}" width="180" height="100" alt=""{% unless group.featured %} loading="lazy"{% endunless %}>
              {% endif %}
            </div>
            <div class="repo-details">
              {% for language in languages %}
                <span class="repo-language" data-language="{{ language | escape }}">{{ language | escape }}</span>
              {% endfor %}
              {% if stats.stars != nil %}
                <span class="repo-stars" title="GitHub stars">{% include icon.liquid name='star' %} {{ stats.stars }}<span class="sr-only"> GitHub stars</span></span>
              {% endif %}
              <div class="repo-links">
                <a href="{{ code_url }}" title="{{ owner }}/{{ project.name }}" aria-label="{{ label }} source code on GitHub">
                  {% include icon.liquid name='code' %} Code
                </a>
                {% if paper.url %}
                  <a href="{{ paper.url }}" title="{{ paper.venue }} {{ paper.year }}" aria-label="{{ label }} paper, {{ paper.venue }} {{ paper.year }}">
                    {% include icon.liquid name='paper' %} Paper
                  </a>
                {% endif %}
              </div>
            </div>
          </article>
        {% endfor %}
      </div>
    </section>
  {% endfor %}
</div>
