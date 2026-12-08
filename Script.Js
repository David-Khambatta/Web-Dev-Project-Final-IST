if (window.jQuery) {
    jQuery(function ($) {
        var $body = $('body');
        var $themeToggle = $('#theme-toggle');
        var lightModeEnabled = window.localStorage.getItem('trilogy-theme') === 'light';

        function setTheme(lightMode) {
            $body.toggleClass('light-mode', lightMode);
            $themeToggle.attr('aria-pressed', String(lightMode));
            $themeToggle.text(lightMode ? 'Dark mode' : 'Light mode');
        }

        setTheme(lightModeEnabled);

        $themeToggle.on('click', function () {
            lightModeEnabled = !$body.hasClass('light-mode');
            setTheme(lightModeEnabled);
            window.localStorage.setItem('trilogy-theme', lightModeEnabled ? 'light' : 'dark');
        });

    });
}