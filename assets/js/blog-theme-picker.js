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
    var selectedTheme = labels[theme] ? theme : defaultTheme;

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

  document.addEventListener('DOMContentLoaded', function() {
    if (!isBlogPage()) {
      return;
    }

    setTheme(getStoredValue(storageKey));
    Array.prototype.forEach.call(document.querySelectorAll('[data-blog-theme-choice]'), function(choice) {
      choice.addEventListener('click', function() {
        setTheme(choice.value);
        var picker = choice.closest('details');
        if (picker) {
          picker.open = false;
        }
      });
    });
  });
})();
