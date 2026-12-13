package com.bodiug.dreamingspanish;

import java.util.Locale;

final class ContentSecurityPolicy {
    private ContentSecurityPolicy() {
    }

    // The app injects inline bootstrap scripts into the page, including the loader of the
    // website's entry module, so an enforced script-src without 'unsafe-inline' blanks the page.
    static String allowInlineScripts(String policy) {
        StringBuilder result = new StringBuilder();
        for (String directive : policy.split(";")) {
            String trimmed = directive.trim();
            if (trimmed.isEmpty()) continue;
            String name = trimmed.split("\\s+", 2)[0].toLowerCase(Locale.ROOT);
            if ((name.equals("script-src") || name.equals("script-src-elem") || name.equals("default-src"))
                    && !trimmed.contains("'unsafe-inline'")) {
                // Nonces, hashes and 'strict-dynamic' make browsers ignore 'unsafe-inline'.
                trimmed = trimmed.replaceAll("\\s+'(nonce-|sha256-|sha384-|sha512-|strict-dynamic)[^']*'", "")
                        + " 'unsafe-inline'";
            }
            if (result.length() > 0) result.append("; ");
            result.append(trimmed);
        }
        return result.toString();
    }
}
