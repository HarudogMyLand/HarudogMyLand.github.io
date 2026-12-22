(function() {
  var storageKey = 'blogTheme';
  var labels = {
    tutorial: 'Paper',
    terminal: 'Terminal',
    pixel: 'Pixel',
    bare: 'Bare'
  };

  function isBlogPage() {
    return document.body.hasAttribute('data-blog-theme');
  }

  function getStoredValue(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function setStoredValue(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {}
  }

  function setTheme(theme) {
    var defaultTheme = 'tutorial';
    var selectedTheme = Object.prototype.hasOwnProperty.call(labels, theme) ? theme : defaultTheme;

    document.body.setAttribute('data-blog-theme', selectedTheme);
    setStoredValue(storageKey, selectedTheme);

    Array.prototype.forEach.call(document.querySelectorAll('[data-blog-theme-choice]'), function(choice) {
      choice.setAttribute('aria-pressed', choice.value === selectedTheme ? 'true' : 'false');
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-blog-theme-label]'), function(label) {
      label.textContent = labels[selectedTheme];
    });

    document.dispatchEvent(new CustomEvent('blogthemechange', {
      detail: { theme: selectedTheme }
    }));
  }

  function restoreTheme() {
    if (!isBlogPage()) return;
    setTheme(getStoredValue(storageKey));
  }

  function init() {
    if (!isBlogPage()) return;

    restoreTheme();
    Array.prototype.forEach.call(document.querySelectorAll('[data-blog-theme-choice]'), function(choice) {
      choice.addEventListener('click', function() {
        setTheme(choice.value);
        var picker = choice.closest('details');
        if (picker) {
          picker.open = false;
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // A page restored from the back/forward cache does not run DOMContentLoaded.
  window.addEventListener('pageshow', restoreTheme);
  window.addEventListener('storage', function(event) {
    if (event.key === storageKey || event.key === null) restoreTheme();
  });
})();
