# Run with: bundle exec ruby scripts/verify_reading.rb
require "jekyll"
require "json"
require "rexml/document"

root = File.expand_path("..", __dir__)
Dir.chdir(root)
site = Jekyll::Site.new(Jekyll.configuration("source" => root, "quiet" => true))
site.reset
site.read
reading = site.data.fetch("reading")
posts = site.posts.docs
topics = reading.fetch("topics").map { |topic| topic.fetch("key") }
series = reading.fetch("series").map { |item| item.fetch("key") }
raise "Duplicate topic/series keys" unless topics.uniq == topics && series.uniq == series
ids = posts.map { |post| post.data.fetch("reading_id") }
raise "Duplicate article IDs" unless ids.uniq == ids
orders = []
posts.each do |post|
  data = post.data
  raise "Unknown/missing topic: #{post.path}" unless data["topics"].is_a?(Array) && !data["topics"].empty? && (data["topics"] - topics).empty?
  raise "Missing language: #{post.path}" unless data["lang"]
  raise "Inline SVG: #{post.path}" if post.content.match?(/<svg\b/i)
  if data["series"]
    raise "Unknown series: #{post.path}" unless series.include?(data["series"])
    raise "Invalid chapter order: #{post.path}" unless data["series_order"].is_a?(Integer)
    orders << [data["lang"], data["series"], data["series_order"]]
  end
  Array(data["related_reading"]).each do |relation|
    raise "Invalid related article: #{post.path}" unless ids.include?(relation["id"]) && relation["id"] != data["reading_id"] && relation["reason"].to_s.strip != ""
  end
  post.content.scan(/include figure\.html src="([^"]+)"/).flatten.each do |src|
    raise "Missing figure: #{src}" unless File.file?(File.join(root, src.delete_prefix("/")))
  end
end
raise "Duplicate chapter orders in one language" unless orders.uniq == orders
raise "Unknown featured article" unless (reading.fetch("featured") - ids).empty?
raise "Unknown selected series" unless (reading.fetch("home_series") - series).empty?
reading.fetch("relations").each do |relation|
  raise "Invalid series relation" unless series.include?(relation["from"]) && series.include?(relation["to"]) && relation["from"] != relation["to"]
  %w[en zh-CN].each { |lang| raise "Missing relationship explanation" if relation.fetch("reason")[lang].to_s.strip.empty? }
end
%w[en zh-CN].each do |lang|
  suffix = lang == "zh-CN" ? "-CN" : ""
  [*["all-posts", "series"].map { |key| "/#{key}#{suffix}/" }, *topics.map { |key| "/topics/#{key}#{suffix}/" }, *series.map { |key| "/series/#{key}#{suffix}/" }].each do |url|
    raise "Missing localized index: #{url}" unless site.pages.any? { |page| page.url == url && page.data["lang"] == lang }
  end
end
figures = Dir["assets/posts/**/*.svg"]
figures.each do |path|
  document = REXML::Document.new(File.read(path))
  raise "Invalid SVG root: #{path}" unless document.root.name == "svg" && document.root.namespace == "http://www.w3.org/2000/svg"
  raise "Unsafe active SVG: #{path}" if File.read(path).match?(/<(?:script|foreignObject)\b|\son\w+=/i)
end
puts "PASS: #{posts.size} article IDs, topics, chapter orders, relationships and bilingual indexes; #{figures.size} standalone SVGs."
