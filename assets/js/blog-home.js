(function() {
  // Page text comes from _data/blog_i18n.yml via #blog-home-i18n.
  var text = {
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    countTitle: '{key}: {count} posts'
  };

  function readText() {
    var el = document.getElementById('blog-home-i18n');
    if (!el) {
      return;
    }
    try {
      Object.assign(text, JSON.parse(el.textContent));
    } catch (error) {}
  }

  function pad(value) {
    return value < 10 ? '0' + value : String(value);
  }

  function heatLevel(count) {
    return Math.min(count, 4);
  }

  // Heatmaps are drawn from the visitor's current date so they stay accurate
  // between site builds. The month view steps by calendar month.
  function renderHeatmaps() {
    var root = document.querySelector('[data-blog-heatmap]');
    if (!root) {
      return;
    }
    var counts = {};
    (root.getAttribute('data-post-dates') || '').split(',').forEach(function(date) {
      if (!date) {
        return;
      }
      [date.slice(0, 4), date.slice(0, 7), date].forEach(function(key) {
        counts[key] = (counts[key] || 0) + 1;
      });
    });

    function cell(key, label, labeled) {
      var count = counts[key] || 0;
      var span = document.createElement('span');
      span.className = 'blog-heatmap__cell' + (labeled ? ' blog-heatmap__cell--labeled' : '');
      span.setAttribute('data-level', heatLevel(count));
      span.title = text.countTitle.replace('{key}', key).replace('{count}', count);
      if (labeled) {
        var b = document.createElement('b');
        var em = document.createElement('em');
        b.textContent = label;
        em.textContent = count;
        span.appendChild(b);
        span.appendChild(em);
      }
      return span;
    }

    var today = new Date();
    var year = today.getFullYear();
    var month = today.getMonth();
    var grids = {};
    Array.prototype.forEach.call(root.querySelectorAll('[data-heatmap-grid]'), function(grid) {
      grids[grid.getAttribute('data-heatmap-grid')] = grid;
      grid.innerHTML = '';
    });

    if (grids.year) {
      for (var y = year - 5; y <= year; y += 1) {
        grids.year.appendChild(cell(String(y), String(y), true));
      }
    }

    if (grids.month) {
      for (var offset = 11; offset >= 0; offset -= 1) {
        var monthDate = new Date(year, month - offset, 1);
        var monthKey = monthDate.getFullYear() + '-' + pad(monthDate.getMonth() + 1);
        grids.month.appendChild(cell(monthKey, text.months[monthDate.getMonth()], true));
      }
    }

    if (grids.day) {
      for (var dayOffset = 364; dayOffset >= 0; dayOffset -= 1) {
        var dayDate = new Date(year, month, today.getDate() - dayOffset);
        var dayKey = dayDate.getFullYear() + '-' + pad(dayDate.getMonth() + 1) + '-' + pad(dayDate.getDate());
        grids.day.appendChild(cell(dayKey, '', false));
      }
    }
  }

  document.addEventListener('DOMContentLoaded', function() {
    readText();
    renderHeatmaps();
    var tabs = Array.from(document.querySelectorAll('[data-heatmap-view]'));
    var panels = Array.from(document.querySelectorAll('[data-heatmap-panel]'));
    tabs.forEach(function(tab) {
      tab.addEventListener('click', function() {
        var view = tab.getAttribute('data-heatmap-view');
        tabs.forEach(function(item) {
          var active = item === tab;
          item.classList.toggle('is-active', active);
          item.setAttribute('aria-pressed', String(active));
        });
        panels.forEach(function(panel) { panel.hidden = panel.getAttribute('data-heatmap-panel') !== view; });
      });
    });
  });
})();
