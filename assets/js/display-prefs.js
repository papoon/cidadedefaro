// display-prefs.js: what the first paint needs to know, applied to <html> before it happens.
//
// Loaded in the <head> (src/partials/meta-common.html, and offline.html) as a classic script: a
// module would only run after the page is drawn, and a page drawn light and then switched to
// dark (or redrawn at 150%) flashes and shifts. The build moves it to the end of <head>, after
// the stylesheets (scripts/head-order.mjs). It lives in assets/ because the build copies it as
// is; it does not go through Vite.
//
// 1. The saved display preferences. The buttons are still handled by src/ui/ux.js (theme) and
//    src/ui/accessibility.js (contrast, font size): the class names and storage keys here must
//    stay the same as theirs.
// 2. Which masthead controls the modules will add, so their room is kept from the first paint
//    (style.css, "Room for the controls the JS adds"): html.js (the modules run: search box and
//    accessibility menu), html.voice-nav-supported (the same test as src/ui/voice-navigation.js)
//    and html.notifications-unsupported (the same test as isSupported() in
//    src/utils/push-notifications.js, which hides its button).
(function () {
    'use strict';
    var root = document.documentElement;

    root.classList.add('js');
    if (window.SpeechRecognition || window.webkitSpeechRecognition) root.classList.add('voice-nav-supported');
    if (!('Notification' in window && 'serviceWorker' in navigator)) root.classList.add('notifications-unsupported');

    try {
        var theme = localStorage.getItem('theme');
        var systemDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (theme === 'dark' || (!theme && systemDark)) root.classList.add('dark-mode');

        if (localStorage.getItem('accessibility-highContrast') === 'true') root.classList.add('high-contrast');

        var size = parseInt(localStorage.getItem('accessibility-fontSize'), 10);
        if (size && size !== 100) root.style.fontSize = Math.max(80, Math.min(150, size)) + '%';
    } catch (e) {
        // Storage blocked (some private modes): the page keeps its defaults
    }
})();
