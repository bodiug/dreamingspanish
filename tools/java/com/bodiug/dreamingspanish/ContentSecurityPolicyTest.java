package com.bodiug.dreamingspanish;

public final class ContentSecurityPolicyTest {
    public static void main(String[] args) {
        require(ContentSecurityPolicy.allowInlineScripts("script-src * 'unsafe-eval' blob: data:")
                        .equals("script-src * 'unsafe-eval' blob: data: 'unsafe-inline'"),
                "Website policy allows the injected inline scripts");
        require(ContentSecurityPolicy.allowInlineScripts("default-src 'self'; script-src 'self' 'nonce-abc' 'strict-dynamic'; img-src *")
                        .equals("default-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; img-src *"),
                "Nonces and strict-dynamic are removed so 'unsafe-inline' takes effect");
        require(ContentSecurityPolicy.allowInlineScripts("script-src 'self' 'unsafe-inline'; frame-ancestors 'none'")
                        .equals("script-src 'self' 'unsafe-inline'; frame-ancestors 'none'"),
                "Policies that already allow inline scripts are unchanged");
        require(ContentSecurityPolicy.allowInlineScripts("frame-ancestors 'none'").equals("frame-ancestors 'none'"),
                "Other directives are unchanged");
        System.out.println("Content security policy checks passed");
    }

    private static void require(boolean condition, String message) {
        if (!condition) throw new AssertionError(message);
    }
}
