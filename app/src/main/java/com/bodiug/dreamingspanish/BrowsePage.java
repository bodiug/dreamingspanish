package com.bodiug.dreamingspanish;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

// The Browse page the app starts on and returns to: the last sort and filters used in the
// website's language library. Search text and other parameters are never kept.
// Based on the saved Browse settings in TomNaber's fork.
final class BrowsePage {
    static final String DEFAULT_QUERY = "sort=easy&hide-watched=true";
    private static final Set<String> FILTERS = new HashSet<>(Arrays.asList(
            "sort", "level", "dialect", "guide", "topic", "sound", "duration", "difficulty",
            "hide-watched", "exclude"));

    private BrowsePage() {
    }

    static String base(WebsiteLanguage language) {
        return "https://app.dreaming.com/" + language.path + "/browse";
    }

    // savedQuery is null when nothing was saved yet; an empty query is a saved "no filters".
    static String url(WebsiteLanguage language, String savedQuery) {
        String query = savedQuery != null ? savedQuery : DEFAULT_QUERY;
        return query.isEmpty() ? base(language) : base(language) + "?" + query;
    }

    // Whether Back from the current page can return through the website's own history, which
    // keeps the loaded Browse page and its scroll position instead of loading the start page again.
    // A video returns to any Browse view of its language; other sections only to the start page.
    static boolean canReturn(String current, String previous, String startUrl, WebsiteLanguage language) {
        if (current == null || previous == null) return false;
        String route = current.split("[?#]", 2)[0];
        String destination = previous.split("#", 2)[0];
        String site = "https://app.dreaming.com/" + language.path + "/";
        if (route.equals(site + "watch")) {
            return destination.equals(base(language)) || destination.startsWith(base(language) + "?");
        }
        if (route.equals(site + "library") || route.equals(site + "series") || route.equals(site + "progress")) {
            return destination.equals(startUrl);
        }
        return false;
    }

    // The filters of a Browse page URL in the given language, keeping their order and encoding,
    // or null when the URL is not that Browse page or only carries search text.
    static String queryFromUrl(String url, WebsiteLanguage language) {
        if (url == null) return null;
        int hash = url.indexOf('#');
        if (hash >= 0) url = url.substring(0, hash);
        String base = base(language);
        if (url.equals(base) || url.equals(base + "?")) return "";
        if (!url.startsWith(base + "?")) return null;
        StringBuilder query = new StringBuilder();
        boolean search = false;
        for (String part : url.substring(base.length() + 1).split("&")) {
            int equals = part.indexOf('=');
            String name = equals > 0 ? part.substring(0, equals) : part;
            if (name.equals("search")) search = true;
            if (equals > 0 && FILTERS.contains(name)) {
                if (query.length() > 0) query.append('&');
                query.append(part);
            }
        }
        // Search results are a temporary view, not a Browse setting to return to.
        return search ? null : query.toString();
    }
}
