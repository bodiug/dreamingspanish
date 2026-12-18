package com.bodiug.dreamingspanish;

public final class WebsiteLanguageTest {
    public static void main(String[] args) {
        require(WebsiteLanguage.SPANISH.startUrl().equals("https://app.dreaming.com/spanish/browse?sort=easy&hide-watched=true"),
                "Spanish keeps the existing start page");
        require(WebsiteLanguage.FRENCH.startUrl().equals("https://app.dreaming.com/french/browse?sort=easy&hide-watched=true"),
                "French opens the French library");
        require(WebsiteLanguage.fromUrl("https://app.dreaming.com/french/watch?id=abc") == WebsiteLanguage.FRENCH,
                "A French page is recognised");
        require(WebsiteLanguage.fromUrl("https://app.dreaming.com/spanish") == WebsiteLanguage.SPANISH,
                "A language root is recognised");
        require(WebsiteLanguage.fromUrl("https://app.dreaming.com/french?x=1") == WebsiteLanguage.FRENCH,
                "A language root with a query is recognised");
        require(WebsiteLanguage.fromUrl("https://app.dreaming.com/profile") == null, "Pages outside a library keep the language");
        require(WebsiteLanguage.fromUrl("https://app.dreaming.com/frenchfries/x") == null, "Only whole path segments count");
        require(WebsiteLanguage.fromUrl("https://example.com/french/browse") == null, "Other sites are ignored");
        require(WebsiteLanguage.fromUrl(null) == null, "No URL keeps the language");
        require(WebsiteLanguage.fromPath("french") == WebsiteLanguage.FRENCH, "Stored French is restored");
        require(WebsiteLanguage.fromPath(null) == WebsiteLanguage.SPANISH, "Spanish is the default");
        require(WebsiteLanguage.fromPath("german") == WebsiteLanguage.SPANISH, "Unknown values fall back to Spanish");
        System.out.println("Website language checks passed");
    }

    private static void require(boolean condition, String message) {
        if (!condition) throw new AssertionError(message);
    }
}
