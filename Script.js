if (window.jQuery) {
    jQuery(function ($) {
        var $body = $('body');
        var $themeToggle = $('#theme-toggle');
        var lightModeEnabled = window.localStorage.getItem('trilogy-theme') === 'light';
        var $searchForm = $('.site-search');
        var $searchInput = $('#site-search-input');
        var $searchResults = $('#site-search-results');
        var searchTimer;
        var pages = [
            { file: 'index.HTML', title: 'Overview' },
            { file: 'sergio-leone.HTML', title: 'Sergio Leone' },
            { file: 'clint-eastwood.HTML', title: 'Clint Eastwood' },
            { file: 'ennio-morricone.HTML', title: 'Ennio Morricone' },
            { file: 'fistful.HTML', title: 'A Fistful of Dollars' },
            { file: 'few-dollars-more.HTML', title: 'For a Few Dollars More' },
            { file: 'good-bad-ugly.HTML', title: 'The Good, the Bad and the Ugly' }
        ];
        var searchableSelector = 'h1, h2, h3, p, dt, dd, th, td, figcaption, li:not(:has(li))';
        var currentPage = decodeURIComponent(window.location.pathname.split('/').pop() || 'index.HTML');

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

        function normalizeText(value) {
            return value.replace(/\s+/g, ' ').trim();
        }

        function findMatches($root, query) {
            var normalizedQuery = query.toLowerCase();
            var matches = [];

            $root.find(searchableSelector).each(function () {
                var text = normalizeText($(this).text());

                if (text.toLowerCase().indexOf(normalizedQuery) !== -1) {
                    matches.push({
                        element: this,
                        text: text
                    });
                }
            });

            return matches;
        }

        function createExcerpt(text, query) {
            var matchIndex = text.toLowerCase().indexOf(query.toLowerCase());
            var excerptStart = Math.max(0, matchIndex - 45);
            var excerptEnd = Math.min(text.length, matchIndex + query.length + 75);
            var excerpt = text.slice(excerptStart, excerptEnd);

            if (excerptStart > 0) {
                excerpt = '…' + excerpt;
            }

            if (excerptEnd < text.length) {
                excerpt += '…';
            }

            return excerpt;
        }

        function renderResults(results, query, failedPages) {
            var $list = $('<ul></ul>');

            $searchResults.empty();

            if (!results.length) {
                $searchResults.append($('<p></p>').text('No matches found for "' + query + '".'));
            } else {
                $searchResults.append($('<p></p>').text(results.length + (results.length === 1 ? ' result' : ' results') + ' for "' + query + '"'));

                $.each(results, function (_, result) {
                    var targetId = 'search-result-' + result.index;
                    var href = result.page.file + '?search=' + encodeURIComponent(query) + '&result=' + result.index + '#' + targetId;
                    var $link = $('<a></a>')
                        .attr('href', href)
                        .append($('<strong></strong>').text(result.page.title + (result.page.file === currentPage ? ' · Current page' : '')))
                        .append($('<span></span>').text(createExcerpt(result.text, query)));

                    $list.append($('<li></li>').append($link));
                });

                $searchResults.append($list);
            }

            if (failedPages.length) {
                $searchResults.append($('<p></p>').text('Could not search: ' + failedPages.join(', ') + '.'));
            }

            $searchResults.prop('hidden', false);
        }

        function searchAllPages(query) {
            var results = [];
            var failedPages = [];
            var currentMatches = findMatches($('main'), query);
            var currentPageInfo = pages.find(function (page) {
                return page.file.toLowerCase() === currentPage.toLowerCase();
            });

            $.each(currentMatches, function (index, match) {
                results.push({
                    page: currentPageInfo || { file: currentPage, title: document.title },
                    index: index,
                    text: match.text
                });
            });

            var pageRequests = pages
                .filter(function (page) {
                    return page.file.toLowerCase() !== currentPage.toLowerCase();
                })
                .map(function (page) {
                    return $.ajax({
                        url: page.file,
                        dataType: 'html'
                    }).then(function (html) {
                        var $page = $('<div></div>').append($.parseHTML(html));
                        var matches = findMatches($page.find('main'), query);

                        $.each(matches, function (index, match) {
                            results.push({
                                page: page,
                                index: index,
                                text: match.text
                            });
                        });
                    }, function () {
                        failedPages.push(page.title);
                    });
                });

            $searchResults.empty().append($('<p></p>').text('Searching all pages…')).prop('hidden', false);

            Promise.all(pageRequests).then(function () {
                renderResults(results, query, failedPages);
            });
        }

        function highlightRequestedResult() {
            var params = new URLSearchParams(window.location.search);
            var query = params.get('search');
            var resultIndex = Number(params.get('result'));

            if (!query || !Number.isInteger(resultIndex) || resultIndex < 0) {
                return;
            }

            var matches = findMatches($('main'), query);
            var target = matches[resultIndex];

            if (!target) {
                return;
            }

            $(target.element)
                .attr('id', 'search-result-' + resultIndex)
                .addClass('search-highlight');

            window.setTimeout(function () {
                target.element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 100);
        }

        $searchForm.on('submit', function (event) {
            event.preventDefault();
        });

        $searchInput.on('input', function () {
            var query = normalizeText($searchInput.val());

            window.clearTimeout(searchTimer);

            if (!query) {
                $searchResults.empty().prop('hidden', true);
                return;
            }

            searchTimer = window.setTimeout(function () {
                searchAllPages(query);
            }, 250);
        });

        highlightRequestedResult();

    });
}
