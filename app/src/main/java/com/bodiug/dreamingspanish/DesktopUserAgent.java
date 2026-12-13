package com.bodiug.dreamingspanish;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

final class DesktopUserAgent {
    static final String FALLBACK_CHROME_MAJOR = "120";
    private static final Pattern CHROME_VERSION = Pattern.compile("Chrome/(\\d+)\\.");

    private DesktopUserAgent() {
    }

    // A desktop Linux user agent that reports the Chrome version of the installed WebView, so
    // websites and embedded players see a current browser that matches the actual engine.
    static String fromWebViewUserAgent(String webViewUserAgent) {
        String major = FALLBACK_CHROME_MAJOR;
        if (webViewUserAgent != null) {
            Matcher match = CHROME_VERSION.matcher(webViewUserAgent);
            if (match.find()) major = match.group(1);
        }
        return "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/"
                + major + ".0.0.0 Safari/537.36 DreamingSpanishTV/1.0";
    }
}
