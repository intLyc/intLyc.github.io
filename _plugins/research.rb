# frozen_string_literal: true

require 'bibtex'

# The bibliography owns publication links, years and ordering. Share these with
# the project cards and keep numbering continuous across Scholar's year groups.
Jekyll::Hooks.register :site, :post_read do |site|
  scholar = site.config.fetch('scholar')
  source = site.in_source_dir(scholar.fetch('source'), scholar.fetch('bibliography'))
  papers = site.data.fetch('research').fetch('papers')
  entries = BibTeX.open(source).entries.values
  groups = entries.group_by { |entry| entry[:year].to_s }
  ordered = groups.keys.sort.reverse.flat_map { |year| groups[year] }
  ordered.each_with_index do |entry, i|
    details = papers[entry.key] ||= {}
    details['number'] = i + 1
    details['title'] = entry[:title].to_s
    details['year'] = entry[:year].to_s
    details['venue'] = entry[:abbr].to_s
    details['url'] = entry[:html].to_s
    export = site.data['publication_bibtex'][entry.key]
    full_names = BibTeX.parse(export).entries.values.first&.author if export
    details['authors'] = [entry.author, full_names].compact.join(' ')
  end
end
