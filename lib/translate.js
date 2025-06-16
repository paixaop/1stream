const config = require('../config');

var Translator = require('l10n-translator'),
    catalog = new Translator('locales', config.defaultLocale);

module.exports = function l10n(str) {
    return catalog.lookup(str).value;
};