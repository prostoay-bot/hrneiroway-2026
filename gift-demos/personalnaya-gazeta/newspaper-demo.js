(() => {
  'use strict';
  const themes = new Set(['editorial', 'party', 'memories']);
  const links = [...document.querySelectorAll('a.nw-demo-order[href*="dizayn=sobytie-dnya"]')];
  function sync() {
    const theme = themes.has(document.body.dataset.theme) ? document.body.dataset.theme : 'editorial';
    links.forEach(link => {
      link.href = '../?dizayn=sobytie-dnya&oformlenie=' + theme;
    });
  }
  sync();
  new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['data-theme']});
})();
