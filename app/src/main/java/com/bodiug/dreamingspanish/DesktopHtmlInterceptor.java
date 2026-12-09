package com.bodiug.dreamingspanish;

import android.webkit.CookieManager;
import android.webkit.WebResourceResponse;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

final class DesktopHtmlInterceptor {
    static final String DESKTOP_USER_AGENT =
            "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
                    + "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 DreamingSpanishTV/1.0";
    private static final int DESKTOP_VIEWPORT_WIDTH = 1280;
    private static final String SETUP_AUTOPLAY_ON = "/_dreamingspanish_tv/setup-on.js";
    private static final String SETUP_AUTOPLAY_OFF = "/_dreamingspanish_tv/setup-off.js";
    private static final String BOOTSTRAP_PREFIX = "/_dreamingspanish_tv/bootstrap";
    private static final String WEBSITE_MODULE_PATH = "/assets/[A-Za-z0-9_.-]+\\.js";
    private static final Pattern MODULE_PATH = Pattern.compile(WEBSITE_MODULE_PATH);
    private static final Pattern MODULE_TAG = Pattern.compile(
            "<script\\b(?=[^>]*\\stype=\"module\")(?![^>]*\\sintegrity\\s*=)"
                    + "[^>]*\\ssrc=\"(" + WEBSITE_MODULE_PATH + ")\"[^>]*>\\s*</script>");

    private DesktopHtmlInterceptor() {
    }

    static WebResourceResponse loadDesktopHtml(String url, boolean autoplayEnabled) {
        HttpURLConnection connection = null;
        try {
            connection = (HttpURLConnection) new URL(url).openConnection();
            connection.setInstanceFollowRedirects(true);
            connection.setUseCaches(false);
            connection.setRequestProperty("Cache-Control", "no-cache");
            connection.setConnectTimeout(8000);
            connection.setReadTimeout(12000);
            connection.setRequestProperty("User-Agent", DESKTOP_USER_AGENT);
            connection.setRequestProperty("Accept", "text/html,application/xhtml+xml");
            connection.setRequestProperty("Accept-Encoding", "identity");
            String cookies = CookieManager.getInstance().getCookie("https://app.dreaming.com");
            if (cookies != null && !cookies.isEmpty()) {
                connection.setRequestProperty("Cookie", cookies);
            }

            int status = connection.getResponseCode();
            InputStream stream = status >= 400 ? connection.getErrorStream() : connection.getInputStream();
            if (stream == null) {
                return null;
            }
            String html;
            try (InputStream responseStream = stream) {
                html = new String(readFully(responseStream), StandardCharsets.UTF_8);
            }
            String patchedHtml = patchInitialHtml(html, autoplayEnabled);
            return new WebResourceResponse(
                    "text/html",
                    "UTF-8",
                    status,
                    connection.getResponseMessage(),
                    responseHeaders(connection),
                    new ByteArrayInputStream(patchedHtml.getBytes(StandardCharsets.UTF_8)));
        } catch (IOException ignored) {
            return null;
        } finally {
            if (connection != null) {
                connection.disconnect();
            }
        }
    }

    private static String patchInitialHtml(String html, boolean autoplayEnabled) {
        // The site's Content Security Policy permits external scripts and blocks inline scripts.
        Matcher module = MODULE_TAG.matcher(html);
        if (module.find()) {
            int entryStart = module.start(1);
            html = html.substring(0, entryStart) + BOOTSTRAP_PREFIX + html.substring(entryStart);
        }
        String setupPath = autoplayEnabled ? SETUP_AUTOPLAY_ON : SETUP_AUTOPLAY_OFF;
        html = html.replaceFirst("<head>", "<head><script src=\"" + setupPath + "\"></script>");
        String viewport = "<meta name=\"viewport\" content=\"width=" + DESKTOP_VIEWPORT_WIDTH
                + ", initial-scale=1, maximum-scale=1, user-scalable=no\">";
        if (html.contains("name=\"viewport\"")) {
            return html.replaceFirst("<meta\\s+name=\"viewport\"[^>]*>", viewport);
        }
        return html.replaceFirst("<head>", "<head>" + viewport);
    }

    static WebResourceResponse loadStartupScript(String path, String networkPolicyScript) {
        if (path == null) {
            return null;
        }
        String script;
        if (SETUP_AUTOPLAY_ON.equals(path) || SETUP_AUTOPLAY_OFF.equals(path)) {
            String autoplay = SETUP_AUTOPLAY_ON.equals(path)
                    ? "removeItem('autoplay')" : "setItem('autoplay','false')";
            script = networkPolicyScript + "\ntry{localStorage." + autoplay + ";}catch(e){}";
        } else if (path.startsWith(BOOTSTRAP_PREFIX)) {
            String modulePath = path.substring(BOOTSTRAP_PREFIX.length());
            if (!MODULE_PATH.matcher(modulePath).matches()) {
                return null;
            }
            script = websiteBootstrap(modulePath);
        } else {
            return null;
        }
        return new WebResourceResponse(
                "application/javascript", "UTF-8", 200, "OK",
                Collections.singletonMap("Cache-Control", "no-store"),
                new ByteArrayInputStream(script.getBytes(StandardCharsets.UTF_8)));
    }

    private static String websiteBootstrap(String modulePath) {
        // Clear only persisted video queries before React hydrates its offline cache.
        return "await new Promise(resolve=>{"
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
                + "await import('" + modulePath + "');";
    }

    private static Map<String, String> responseHeaders(HttpURLConnection connection) {
        Map<String, String> headers = new HashMap<>();
        for (Map.Entry<String, List<String>> entry : connection.getHeaderFields().entrySet()) {
            String name = entry.getKey();
            if (name != null && !name.equalsIgnoreCase("Content-Encoding")
                    && !name.equalsIgnoreCase("Content-Length")
                    && entry.getValue() != null && !entry.getValue().isEmpty()) {
                headers.put(name, entry.getValue().get(0));
            }
        }
        return headers;
    }

    private static byte[] readFully(InputStream stream) throws IOException {
        ByteArrayOutputStream output = new ByteArrayOutputStream();
        byte[] buffer = new byte[8192];
        int read;
        while ((read = stream.read(buffer)) != -1) {
            output.write(buffer, 0, read);
        }
        return output.toByteArray();
    }
}
