package com.bodiug.dreamingspanish;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

final class WebsiteHtmlPatch {
    private static final int DESKTOP_VIEWPORT_WIDTH = 1280;

    private WebsiteHtmlPatch() {
    }

    static String patch(String html, boolean autoplayEnabled, String networkPolicyScript) {
        html = patchWebsiteBootstrap(html);
        String autoplay = "<script>try{localStorage."
                + (autoplayEnabled ? "removeItem('autoplay')" : "setItem('autoplay','false')")
                + ";}catch(e){}</script>";
        html = html.replaceFirst("<head>", Matcher.quoteReplacement(
                "<head><script>" + networkPolicyScript + "</script>" + autoplay));
        String viewport = "<meta name=\"viewport\" content=\"width=" + DESKTOP_VIEWPORT_WIDTH
                + ", initial-scale=1, maximum-scale=1, user-scalable=no\">";
        if (html.contains("name=\"viewport\"")) {
            return html.replaceFirst("<meta\\s+name=\"viewport\"[^>]*>", viewport);
        }
        return html.replaceFirst("<head>", "<head>" + viewport);
    }

    private static String patchWebsiteBootstrap(String html) {
        // Clear only persisted video queries before React hydrates its offline cache.
        Pattern module = Pattern.compile("<script\\b(?=[^>]*type=\"module\")[^>]*src=\"(/assets/[A-Za-z0-9_.-]+\\.js)\"[^>]*>\\s*</script>");
        Matcher match = module.matcher(html);
        if (!match.find()) {
            return html;
        }
        // Download the entry module while the cleanup below runs, instead of only after it.
        String preload = "<link rel=\"modulepreload\" crossorigin href=\"" + match.group(1) + "\">";
        String bootstrap = preload + "<script type=\"module\">"
                + "await new Promise(resolve=>{"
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
                + "}catch(e){resolve();}});"
                + "await import('" + match.group(1) + "');</script>";
        return match.replaceFirst(Matcher.quoteReplacement(bootstrap));
    }
}
