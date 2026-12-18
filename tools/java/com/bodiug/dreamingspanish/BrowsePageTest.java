package com.bodiug.dreamingspanish;

import java.util.Objects;

public final class BrowsePageTest {
    private static final String SPANISH = "https://app.dreaming.com/spanish/browse";

    public static void main(String[] args) {
        require(BrowsePage.url(WebsiteLanguage.SPANISH, null).equals(SPANISH + "?sort=easy&hide-watched=true"),
                "The default start page is unchanged");
        require(BrowsePage.url(WebsiteLanguage.FRENCH, "sort=new&level=2").equals(
                "https://app.dreaming.com/french/browse?sort=new&level=2"), "Saved filters per language");
        require(BrowsePage.url(WebsiteLanguage.SPANISH, "").equals(SPANISH), "Saved without filters");

        String filtered = SPANISH + "?sort=hard&level=1%2C2&dialect=ar&guide=one%2Ctwo&topic=food"
                + "&sound=other&duration=short&difficulty=3&hide-watched=True&exclude=level";
        expect(filtered.substring(SPANISH.length() + 1), filtered + "#top");
        expect("sort=short", SPANISH + "?code=abc&sort=short&state=xyz");
        expect("", SPANISH);
        expect("", SPANISH + "?#top");
        expect(null, SPANISH + "?sort=easy&search=private");
        expect(null, SPANISH + "/other?sort=easy");
        expect(null, "https://app.dreaming.com/spanish/watch?id=123");
        expect(null, "https://app.dreaming.com/french/browse?sort=easy");
        expect(null, "https://other.invalid/spanish/browse?sort=easy");
        expect(null, null);
        String start = SPANISH + "?sort=easy&hide-watched=true";
        String site = "https://app.dreaming.com/spanish/";
        require(BrowsePage.canReturn(site + "watch?id=1", SPANISH + "?sort=new&search=gato#top", start, WebsiteLanguage.SPANISH),
                "A video returns to the Browse view it was opened from, including search results");
        require(BrowsePage.canReturn(site + "watch?id=1", SPANISH, start, WebsiteLanguage.SPANISH), "Browse without filters");
        for (String section : new String[] {"library", "series", "progress"}) {
            require(BrowsePage.canReturn(site + section + "?tab=1", start + "#top", start, WebsiteLanguage.SPANISH),
                    section + " returns to the start page");
            require(!BrowsePage.canReturn(site + section, SPANISH + "?sort=new", start, WebsiteLanguage.SPANISH),
                    section + " does not return to another Browse view");
        }
        require(!BrowsePage.canReturn(site + "watch?id=1", site + "watch?id=0", start, WebsiteLanguage.SPANISH),
                "A video opened from another video loads the start page");
        require(!BrowsePage.canReturn(site + "watch?id=1", SPANISH + "/other", start, WebsiteLanguage.SPANISH), "Only Browse");
        require(!BrowsePage.canReturn("https://app.dreaming.com/french/watch?id=1", SPANISH, start, WebsiteLanguage.SPANISH),
                "Other languages load the start page");
        require(!BrowsePage.canReturn(site + "profile", start, start, WebsiteLanguage.SPANISH), "Other pages load the start page");
        require(!BrowsePage.canReturn(null, start, start, WebsiteLanguage.SPANISH), "No current page");
        System.out.println("Browse page checks passed");
    }

    private static void expect(String expected, String url) {
        String actual = BrowsePage.queryFromUrl(url, WebsiteLanguage.SPANISH);
        if (!Objects.equals(expected, actual)) throw new AssertionError("Expected " + expected + ", got " + actual + " for " + url);
    }

    private static void require(boolean condition, String message) {
        if (!condition) throw new AssertionError(message);
    }
}
