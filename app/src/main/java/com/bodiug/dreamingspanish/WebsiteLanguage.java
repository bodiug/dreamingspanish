package com.bodiug.dreamingspanish;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

// The language library the website shows. The website decides it from the account's
// subscription and its own language menu; the app follows it for its start page (BrowsePage).
enum WebsiteLanguage {
    SPANISH("spanish"),
    FRENCH("french"),
    CHINESE("chinese");

    private static final Pattern LANGUAGE_PAGE =
            Pattern.compile("^https://app\\.dreaming\\.com/([a-z]+)(?:[/?#]|$)");

    final String path;

    WebsiteLanguage(String path) {
        this.path = path;
    }

    // The language of a website page, or null for pages outside a language library.
    static WebsiteLanguage fromUrl(String url) {
        if (url == null) return null;
        Matcher match = LANGUAGE_PAGE.matcher(url);
        return match.find() ? fromPathOrNull(match.group(1)) : null;
    }

    static WebsiteLanguage fromPath(String path) {
        WebsiteLanguage language = fromPathOrNull(path);
        return language != null ? language : SPANISH;
    }

    private static WebsiteLanguage fromPathOrNull(String path) {
        for (WebsiteLanguage language : values()) {
            if (language.path.equals(path)) return language;
        }
        return null;
    }
}
