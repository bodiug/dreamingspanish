package com.bodiug.dreamingspanish;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

// The website's Content Security Policy allows same-origin script files but blocks inline
// scripts, so the app's startup scripts are served as files under a reserved path of the
// website's origin instead of being written inline into the page (approach by Tom Naber).
final class WebsiteHtmlPatch {
    static final String SCRIPT_PREFIX = "/_dreamingspanish_tv/";
    private static final String SETUP_AUTOPLAY_ON = SCRIPT_PREFIX + "setup-autoplay-on.js";
    private static final String SETUP_AUTOPLAY_OFF = SCRIPT_PREFIX + "setup-autoplay-off.js";
    private static final String BOOTSTRAP_PREFIX = SCRIPT_PREFIX + "bootstrap";
    private static final String ENTRY_MODULE_PATH = "/assets/[A-Za-z0-9_.-]+\\.js";
    private static final Pattern ENTRY_MODULE = Pattern.compile(ENTRY_MODULE_PATH);
    private static final Pattern ENTRY_MODULE_TAG = Pattern.compile(
            "<script\\b(?=[^>]*type=\"module\")[^>]*src=\"(" + ENTRY_MODULE_PATH + ")\"[^>]*>\\s*</script>");
    private static final int DESKTOP_VIEWPORT_WIDTH = 1280;

    private WebsiteHtmlPatch() {
    }

    static String patch(String html, boolean autoplayEnabled) {
        Matcher entry = ENTRY_MODULE_TAG.matcher(html);
        if (entry.find()) {
            String module = entry.group(1);
            // Download the entry module while the startup cleanup runs, instead of only after it.
            html = entry.replaceFirst(Matcher.quoteReplacement(
                    "<link rel=\"modulepreload\" crossorigin href=\"" + module + "\">"
                            + "<script type=\"module\" src=\"" + BOOTSTRAP_PREFIX + module + "\"></script>"));
        }
        String setup = autoplayEnabled ? SETUP_AUTOPLAY_ON : SETUP_AUTOPLAY_OFF;
        html = html.replaceFirst("<head>", Matcher.quoteReplacement("<head><script src=\"" + setup + "\"></script>"));
        String viewport = "<meta name=\"viewport\" content=\"width=" + DESKTOP_VIEWPORT_WIDTH
                + ", initial-scale=1, maximum-scale=1, user-scalable=no\">";
        if (html.contains("name=\"viewport\"")) {
            return html.replaceFirst("<meta\\s+name=\"viewport\"[^>]*>", viewport);
        }
        return html.replaceFirst("<head>", "<head>" + viewport);
    }

    // Whether a request loads a website page that needs the app's patch: the main frame, or the
    // same navigation when the website's service worker fetches it, which only shows as an HTML
    // request for a page path.
    static boolean isPageRequest(String path, String accept, boolean mainFrame) {
        if (mainFrame) return true;
        if (path == null || accept == null || !accept.contains("text/html")) return false;
        if (path.startsWith("/assets/") || path.startsWith("/api/") || path.startsWith("/videos/")
                || path.startsWith("/favicon/") || path.startsWith(SCRIPT_PREFIX)) {
            return false;
        }
        String last = path.substring(path.lastIndexOf('/') + 1);
        return !last.contains(".") || last.endsWith(".html");
    }

    // Returns the startup script for a path under SCRIPT_PREFIX, or null for any other path.
    static String startupScript(String path, String networkPolicyScript) {
        if (SETUP_AUTOPLAY_ON.equals(path) || SETUP_AUTOPLAY_OFF.equals(path)) {
            return networkPolicyScript + "\ntry{localStorage."
                    + (SETUP_AUTOPLAY_ON.equals(path) ? "removeItem('autoplay')" : "setItem('autoplay','false')")
                    + ";}catch(e){}\n";
        }
        if (path != null && path.startsWith(BOOTSTRAP_PREFIX)) {
            String module = path.substring(BOOTSTRAP_PREFIX.length());
            if (!ENTRY_MODULE.matcher(module).matches()) {
                return null;
            }
            // Clear only persisted video queries before React hydrates its offline cache.
            return CLEANUP + "await import('" + module + "');\n";
        }
        return null;
    }

    private static final String CLEANUP = "await new Promise(resolve=>{"
                + "try{const request=indexedDB.open('react_query_offline_db');"
                + "request.onupgradeneeded=()=>{request.transaction.abort();resolve();};"
                + "request.onerror=()=>resolve();"
                + "request.onblocked=()=>resolve();"
                + "request.onsuccess=()=>{const db=request.result;"
                + "if(!db.objectStoreNames.contains('queries')){db.close();resolve();return;}"
                + "try{const tx=db.transaction('queries','readwrite');"
                + "tx.oncomplete=tx.onerror=tx.onabort=()=>{db.close();resolve();};"
                + "const cursor=tx.objectStore('queries').openCursor();"
                + "cursor.onsuccess=()=>{const row=cursor.result;if(!row)return;"
                + "const value=row.value;if(Array.isArray(value.state?.queries)){"
                + "value.state.queries=value.state.queries.filter(query=>{"
                + "const key=Array.isArray(query.queryKey)?query.queryKey[0]:query.queryKey;"
                + "return key!=='videosState'&&key!=='videoState';});row.update(value);}"
                + "row.continue();};}catch(e){db.close();resolve();}};"
                + "}catch(e){resolve();}});";
}
