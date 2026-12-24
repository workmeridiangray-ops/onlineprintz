# Search checklist: SEO, AEO, GEO

SEO = Google and Bing. AEO = being the direct answer. GEO = being cited by ChatGPT, Perplexity, Gemini and Copilot.
Audited 24 December 2026 across all 809 sitemap pages.

## Done in the code
- [x] Sitemap index with 5 sitemaps (pages, categories, products, guides, guide hubs), 809 unique pages, 667 product images, real last-changed dates
- [x] Every page names itself as the canonical page (Contact, Quote, Track and 4 policy pages used to point to the homepage)
- [x] Unique title and description on every page, descriptions within 160 characters
- [x] Social preview title, image and link on every page
- [x] Titles and descriptions in the page head for every crawler, including GPTBot, ClaudeBot and PerplexityBot
- [x] Structured data: store, search box, products with price, delivery and returns, breadcrumbs, articles, FAQs, about, contact
- [x] FAQs on the homepage, products, guides and international page
- [x] "In short" answer at the top of guides
- [x] Links to the official rules on guides that discuss regulations
- [x] robots.txt, llms.txt, llms-full.txt, RSS feed
- [x] Product photos resized for the visitor's screen
- [x] IndexNow: tells Bing about changed pages daily (needs `INTERNAL_CRON=1`)

## To do on the accounts (cannot be done in code)
- [ ] Set `NEXT_PUBLIC_SITE_URL=https://onlineprintz.com` before building. Every canonical and sitemap link uses it.
- [ ] Google Search Console: verify the domain, submit `https://onlineprintz.com/sitemap.xml`
- [ ] Bing Webmaster Tools: import from Search Console
- [ ] Google Business Profile with the real address, hours and phone
- [ ] Phone number and address in Admin > Settings; they feed the store's structured data
- [ ] `NEXT_PUBLIC_SOCIAL_LINKS`: Instagram, LinkedIn, Facebook, YouTube links, comma separated
- [ ] Photos for the 47 products without one
- [ ] Ask delivered customers for reviews; approved ones can show stars in search
- [ ] A named expert as guide author or reviewer, with a short bio
- [ ] Listings and mentions elsewhere: IndiaMART, Justdial, trade press, suppliers

## Every month
- [ ] Search Console > Pages: fix anything "not indexed" that should be
- [ ] Search Console > Performance: improve titles on pages with many views but few clicks
- [ ] Ask ChatGPT, Perplexity and Gemini "where can I print [product] in India" and note who they cite
- [ ] Update guides whose rules changed, and change the `date` in the file only when the text really changed
