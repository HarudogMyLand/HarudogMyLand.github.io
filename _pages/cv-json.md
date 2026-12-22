---
layout: archive
title: "CV"
permalink: /cv-json/
author_profile: true
redirect_from:
  - /resume-json
---

{% include base_path %}

<link rel="stylesheet" href="{{ base_path }}/assets/css/cv-style.css">
{% include cv-template.html %}

{% assign cv_pdf = site.static_files | where: "path", "/files/cv.pdf" | first %}
<div class="cv-download-links">
  {% if cv_pdf %}
    <a href="{{ base_path }}/files/cv.pdf" class="btn btn--primary">Download CV as PDF</a>
  {% endif %}
  <a href="{{ '/cv/' | relative_url }}" class="btn btn--inverse">View Markdown CV</a>
</div>
