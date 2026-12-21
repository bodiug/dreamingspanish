package com.bodiug.dreamingspanish;

public final class WebsiteHtmlPatchTest {
    public static void main(String[] args) {
        String html = "<!doctype html><html><head><meta name=\"viewport\" content=\"width=device-width\">"
                + "<script src=\"/app-init.js\"></script>"
                + "<script type=\"module\" crossorigin src=\"/assets/index-D_kQSz7i.js\"></script>"
                + "</head><body><div id=\"root\"></div></body></html>";
        String patched = WebsiteHtmlPatch.patch(html, true);
        require(!patched.matches("(?s).*<script(?![^>]*\\ssrc=)[^>]*>.*"), "No inline scripts, which the website's CSP blocks");
        int setup = patched.indexOf("<script src=\"/_dreamingspanish_tv/setup-autoplay-on.js\"></script>");
        require(setup > 0 && setup < patched.indexOf("/app-init.js"), "The app's setup runs before website scripts");
        int preload = patched.indexOf("<link rel=\"modulepreload\" crossorigin href=\"/assets/index-D_kQSz7i.js\">");
        int bootstrap = patched.indexOf("<script type=\"module\" src=\"/_dreamingspanish_tv/bootstrap/assets/index-D_kQSz7i.js\"></script>");
        require(preload > 0 && preload < bootstrap, "Preloads the entry module and loads it through the bootstrap");
        require(!patched.contains("src=\"/assets/index-D_kQSz7i.js\""), "The original entry script is replaced");
        require(patched.contains("width=1280") && !patched.contains("width=device-width"), "Desktop viewport");
        require(WebsiteHtmlPatch.patch(html, false).contains("/_dreamingspanish_tv/setup-autoplay-off.js"), "Autoplay off setup");

        String on = WebsiteHtmlPatch.startupScript("/_dreamingspanish_tv/setup-autoplay-on.js", "/*policy*/");
        require(on.startsWith("/*policy*/") && on.contains("localStorage.removeItem('autoplay')"), "Setup with autoplay on");
        String off = WebsiteHtmlPatch.startupScript("/_dreamingspanish_tv/setup-autoplay-off.js", "/*policy*/");
        require(off.contains("localStorage.setItem('autoplay','false')"), "Setup with autoplay off");
        String boot = WebsiteHtmlPatch.startupScript("/_dreamingspanish_tv/bootstrap/assets/index-D_kQSz7i.js", "");
        require(boot.indexOf("indexedDB.open('react_query_offline_db')") < boot.indexOf("await import('/assets/index-D_kQSz7i.js')"),
                "The bootstrap clears stored video lists, then imports the entry module");
        require(WebsiteHtmlPatch.startupScript("/_dreamingspanish_tv/bootstrap/assets/x.js');alert(1);//.js", "") == null,
                "Only plain entry module paths are accepted");
        require(WebsiteHtmlPatch.startupScript("/_dreamingspanish_tv/bootstrap/https://evil.example/x.js", "") == null,
                "No modules from other origins");
        require(WebsiteHtmlPatch.startupScript("/_dreamingspanish_tv/other.js", "") == null, "Unknown paths are not served");
        require(WebsiteHtmlPatch.startupScript("/assets/index.js", "") == null, "Website paths are not served");

        String unknown = "<html><head><script src=\"/other.js\"></script></head></html>";
        require(!WebsiteHtmlPatch.patch(unknown, false).contains("modulepreload"), "No preload without an entry module");
        String html5 = "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8";
        require(WebsiteHtmlPatch.isPageRequest("/spanish/browse", null, true), "The main frame is a page");
        require(WebsiteHtmlPatch.isPageRequest("/spanish/watch", html5, false), "A page fetched by the service worker");
        require(WebsiteHtmlPatch.isPageRequest("/index.html", html5, false), "The offline page fallback");
        require(!WebsiteHtmlPatch.isPageRequest("/spanish/browse", "*/*", false), "Script and data requests are not pages");
        require(!WebsiteHtmlPatch.isPageRequest("/assets/index-D_kQSz7i.js", html5, false), "Assets are not pages");
        require(!WebsiteHtmlPatch.isPageRequest("/api/video", html5, false), "API requests are not pages");
        require(!WebsiteHtmlPatch.isPageRequest("/videos/prod/es.json", html5, false), "The catalogue is not a page");
        require(!WebsiteHtmlPatch.isPageRequest("/manifest.json", html5, false), "Files are not pages");
        require(!WebsiteHtmlPatch.isPageRequest("/_dreamingspanish_tv/setup-autoplay-on.js", html5, false), "App scripts are not pages");
        System.out.println("Website HTML patch checks passed");
    }

    private static void require(boolean condition, String message) {
        if (!condition) throw new AssertionError(message);
    }
}
