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

        var $pages = $('.overview-panel');
        var currentPage = 0;

        $pages.not(':first').attr('hidden', true);

        $('#next-page').on('click', function () {
            var nextPage = (currentPage + 1) % $pages.length;
            var $current = $pages.eq(currentPage);
            var $next = $pages.eq(nextPage);
            var $button = $(this);

            $button.prop('disabled', true);
            $current.stop(true, true).fadeOut(180, function () {
                $current.removeAttr('aria-current').attr('hidden', true);
                $next.removeAttr('hidden').hide().attr('aria-current', 'step').fadeIn(180, function () {
                    currentPage = nextPage;
                    $('#page-number').text('Page ' + (currentPage + 1) + ' of ' + $pages.length);
                    $button.prop('disabled', false);
                });
            });
        });
    });
}