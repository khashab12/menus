// The English dictionary is fetched only when the reader chose English.
if (window.lang && window.lang() === 'en') document.write('<script src="' + (window.ZF_EN_SRC || 'i18n/en.js') + '"><\/script>');
