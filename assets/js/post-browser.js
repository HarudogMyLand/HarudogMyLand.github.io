(function() {
  'use strict';

  function normalize(value) {
    return String(value || '').normalize('NFKC').toLocaleLowerCase();
  }

  function init(root) {
    if (root.dataset.browserReady) return;
    var text = JSON.parse(root.querySelector('[data-browser-i18n]').textContent);
    var pageSize = Number(root.dataset.pageSize) || 10;
    var search = root.querySelector('[data-post-search]');
    var column = root.querySelector('[data-post-column]');
    var year = root.querySelector('[data-post-year]');
    var picker = root.querySelector('[data-tag-picker]');
    var tagSearch = root.querySelector('[data-tag-search]');
    var tagButtons = Array.from(root.querySelectorAll('[data-post-tag]'));
    var pagination = root.querySelector('[data-post-pagination]');
    var clear = root.querySelector('[data-clear-filters]');
    var chips = root.querySelector('[data-active-tags]');
    var rows = Array.from(root.querySelectorAll('[data-post-row]')).map(function(row) {
      var tags = JSON.parse(row.dataset.tags || '[]') || [];
      var columns = JSON.parse(row.dataset.columns || '[]') || [];
      return {
        element: row,
        tags: tags,
        columns: columns,
        year: row.dataset.year,
        search: normalize(row.dataset.search + ' ' + tags.join(' ') + ' ' + columns.join(' '))
      };
    });
    var state;

    function format(pattern, values) {
      return pattern.replace(/\{(\w+)\}/g, function(match, key) {
        return Object.prototype.hasOwnProperty.call(values, key) ? values[key] : match;
      });
    }

    function selectValue(select, value) {
      return select && Array.from(select.options).some(function(option) {
        return option.value === value;
      }) ? value : '';
    }

    function readState() {
      var params = new URL(window.location.href).searchParams;
      var tag = params.get('tag') || '';
      var requestedPage = params.get('page') || '1';
      state = {
        q: params.get('q') || '',
        column: selectValue(column, params.get('column') || ''),
        year: selectValue(year, params.get('year') || ''),
        tag: tagButtons.some(function(button) { return button.dataset.postTag === tag; }) ? tag : '',
        page: /^\d{1,9}$/.test(requestedPage) ? Math.max(1, Number(requestedPage)) : 1
      };
      search.value = state.q;
      if (column) column.value = state.column;
      year.value = state.year;
    }

    function urlFor(page) {
      var url = new URL(window.location.href);
      ['q', 'column', 'year', 'tag'].forEach(function(key) {
        if (state[key]) url.searchParams.set(key, state[key]);
        else url.searchParams.delete(key);
      });
      if (page > 1) url.searchParams.set('page', page);
      else url.searchParams.delete('page');
      return url.pathname + url.search + url.hash;
    }

    function saveState(mode) {
      var url = urlFor(state.page);
      if (url !== window.location.pathname + window.location.search + window.location.hash) {
        window.history[mode === 'push' ? 'pushState' : 'replaceState'](null, '', url);
      }
    }

    function pageLink(label, target, description, current) {
      var link = document.createElement('a');
      link.href = urlFor(target);
      link.textContent = label;
      link.setAttribute('aria-label', description);
      if (current) link.setAttribute('aria-current', 'page');
      link.addEventListener('click', function(event) {
        if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        state.page = target;
        render('push');
        var activePage = pagination.querySelector('[aria-current="page"]');
        if (activePage) activePage.focus({ preventScroll: true });
        root.scrollIntoView({ block: 'start', behavior: 'auto' });
      });
      pagination.appendChild(link);
    }

    function render(mode) {
      var terms = normalize(state.q).trim().split(/\s+/).filter(Boolean);
      var matching = rows.filter(function(row) {
        return (!state.column || row.columns.includes(state.column)) &&
          (!state.year || row.year === state.year) &&
          (!state.tag || row.tags.includes(state.tag)) &&
          terms.every(function(term) { return row.search.includes(term); });
      });
      var total = matching.length;
      var pages = Math.max(1, Math.ceil(total / pageSize));
      state.page = Math.min(state.page, pages);
      var start = (state.page - 1) * pageSize;
      var visible = new Set(matching.slice(start, start + pageSize));
      rows.forEach(function(row) { row.element.hidden = !visible.has(row); });
      root.querySelector('[data-post-empty]').hidden = total > 0;
      root.querySelector('[data-post-count]').textContent = format(text.results, {
        start: total ? start + 1 : 0,
        end: Math.min(start + pageSize, total),
        total: total
      });
      clear.hidden = !(state.q || state.column || state.year || state.tag);
      tagButtons.forEach(function(button) {
        button.setAttribute('aria-pressed', String(button.dataset.postTag === state.tag));
      });
      chips.replaceChildren();
      if (state.tag) {
        var chip = document.createElement('button');
        chip.type = 'button';
        chip.textContent = '#' + state.tag + ' ×';
        chip.setAttribute('aria-label', format(text.remove_tag, { tag: state.tag }));
        chip.addEventListener('click', function() {
          state.tag = '';
          state.page = 1;
          render('push');
          picker.querySelector('summary').focus();
        });
        chips.appendChild(chip);
      }

      pagination.replaceChildren();
      pagination.hidden = pages <= 1;
      if (pages > 1) {
        if (state.page > 1) pageLink('←', state.page - 1, text.previous);
        var last = 0;
        [1, state.page - 1, state.page, state.page + 1, pages].filter(function(page, index, all) {
          return page >= 1 && page <= pages && all.indexOf(page) === index;
        }).sort(function(a, b) { return a - b; }).forEach(function(page) {
          if (last && page - last > 1) {
            var gap = document.createElement('span');
            gap.textContent = '…';
            gap.setAttribute('aria-hidden', 'true');
            pagination.appendChild(gap);
          }
          pageLink(String(page), page, format(text.page_label, { page: page }), page === state.page);
          last = page;
        });
        if (state.page < pages) pageLink('→', state.page + 1, text.next);
      }
      if (mode) saveState(mode);
    }

    function update(mode) {
      state.q = search.value;
      state.column = column ? column.value : '';
      state.year = year.value;
      state.page = 1;
      render(mode);
    }

    search.addEventListener('input', function() { update('replace'); });
    if (column) column.addEventListener('change', function() { update('push'); });
    year.addEventListener('change', function() { update('push'); });
    tagButtons.forEach(function(button) {
      button.addEventListener('click', function() {
        state.tag = button.dataset.postTag;
        state.page = 1;
        render('push');
        picker.open = false;
        picker.querySelector('summary').focus();
      });
    });
    tagSearch.addEventListener('input', function() {
      var term = normalize(tagSearch.value).trim();
      var found = 0;
      tagButtons.forEach(function(button) {
        var tag = button.dataset.postTag;
        button.hidden = !!tag && !normalize(tag).includes(term);
        if (tag && !button.hidden) found += 1;
      });
      root.querySelector('[data-tags-empty]').hidden = found > 0;
    });
    clear.addEventListener('click', function() {
      search.value = '';
      if (column) column.value = '';
      year.value = '';
      state.tag = '';
      tagSearch.value = '';
      tagSearch.dispatchEvent(new Event('input'));
      update('push');
      search.focus();
    });
    root.addEventListener('keydown', function(event) {
      if (event.key === 'Escape' && picker.open) {
        picker.open = false;
        picker.querySelector('summary').focus();
      }
    });
    document.addEventListener('click', function(event) {
      if (!picker.contains(event.target)) picker.open = false;
    });
    window.addEventListener('popstate', function() {
      readState();
      render();
    });
    readState();
    render('replace');
    root.querySelectorAll('[data-browser-controls]').forEach(function(control) { control.hidden = false; });
    root.dataset.browserReady = 'true';
  }

  document.querySelectorAll('[data-post-browser]').forEach(init);
})();
