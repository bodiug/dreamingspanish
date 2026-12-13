package com.bodiug.dreamingspanish;

public final class DesktopUserAgentTest {
    public static void main(String[] args) {
        String webView = "Mozilla/5.0 (Linux; Android 11; SHIELD Android TV Build/RQ1A.210105.003; wv) "
                + "AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/158.0.8127.92 Mobile Safari/537.36";
        require(DesktopUserAgent.fromWebViewUserAgent(webView).equals(
                        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36 DreamingSpanishTV/1.0"),
                "Reports the installed WebView's Chrome major version on desktop Linux");
        require(DesktopUserAgent.fromWebViewUserAgent(null).contains("Chrome/120.0.0.0 "),
                "Falls back when the WebView user agent is unavailable");
        require(DesktopUserAgent.fromWebViewUserAgent("Mozilla/5.0 (Linux; Android 11; wv)").contains("Chrome/120.0.0.0 "),
                "Falls back when the WebView user agent has no Chrome version");
        require(!DesktopUserAgent.fromWebViewUserAgent(webView).contains("Android"),
                "Keeps the desktop layout");
        System.out.println("Desktop user agent checks passed");
    }

    private static void require(boolean condition, String message) {
        if (!condition) throw new AssertionError(message);
    }
}
