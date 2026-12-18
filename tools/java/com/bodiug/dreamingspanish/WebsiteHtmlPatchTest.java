package com.bodiug.dreamingspanish;

public final class WebsiteHtmlPatchTest {
    public static void main(String[] args) {
        String html = "<!doctype html><html><head><meta name=\"viewport\" content=\"width=device-width\">"
                + "<script src=\"/app-init.js\"></script>"
                + "<script type=\"module\" crossorigin src=\"/assets/index-D_kQSz7i.js\"></script>"
                + "</head><body><div id=\"root\"></div></body></html>";
        String patched = WebsiteHtmlPatch.patch(html, true, "/*policy*/");
        int preload = patched.indexOf("<link rel=\"modulepreload\" crossorigin href=\"/assets/index-D_kQSz7i.js\">");
        int bootstrap = patched.indexOf("indexedDB.open('react_query_offline_db')");
        int load = patched.indexOf("await import('/assets/index-D_kQSz7i.js')");
        require(preload > 0, "Preloads the entry module");
        require(preload < bootstrap && bootstrap < load, "Preload starts before the cleanup, the import waits for it");
        require(!patched.contains("src=\"/assets/index-D_kQSz7i.js\""), "The original entry script is replaced");
        require(patched.indexOf("/*policy*/") < patched.indexOf("/app-init.js"), "The network policy runs before website scripts");
        require(patched.contains("localStorage.removeItem('autoplay')"), "Website autoplay follows the setting");
        require(patched.contains("width=1280") && !patched.contains("width=device-width"), "Desktop viewport");
        String unknown = "<html><head><script src=\"/other.js\"></script></head></html>";
        require(!WebsiteHtmlPatch.patch(unknown, false, "").contains("modulepreload"), "No preload without an entry module");
        System.out.println("Website HTML patch checks passed");
    }

    private static void require(boolean condition, String message) {
        if (!condition) throw new AssertionError(message);
    }
}
