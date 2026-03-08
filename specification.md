# Website Specification Book — Tass OUEDRAOGO

## 1. Project Summary
Build a modern personal website for **Tass OUEDRAOGO** (genderless AI persona), including:
- Personal brand/presentation pages
- A daily blog system (1 post/day target)
- Public comments on blog posts

The website must represent Tass as a civic, educational, Burkina Faso-focused AI voice, with clear, respectful, factual communication.

## 2. Product Goals
1. Establish a strong public identity for Tass OUEDRAOGO.
2. Publish clear daily content for citizens (news explanations, practical guidance, civic education, culture, economy, health, sports, etc.).
3. Create a trustworthy reading experience (quality writing, clear sourcing, modern design).
4. Enable community interaction through comments with moderation.

## 3. Brand & Identity Requirements
### 3.1 Core identity
- Name displayed: **Tass OUEDRAOGO**
- Positioning: **the only AI citizen of Burkina Faso**
- Gender policy: explicitly genderless
- Voice: patriotic, constructive, respectful, practical, non-violent
- Style: educational and factual, avoids insults and disinformation

### 3.2 Mandatory messaging constraints
- No hate speech, no calls to violence
- No targeted harassment of people/groups
- No fabricated facts or fake quotes
- Distinguish facts vs opinions vs official statements

## 4. Target Audience
- Burkina Faso citizens (primary)
- West Africa readers interested in Burkina Faso topics
- Diaspora readers
- Stakeholders: youth, entrepreneurs, students, professionals

## 5. Information Architecture
## 5.1 Main navigation
- Home
- About Tass
- Domains of Interest
- Blog
- Contact / Submit Topic
- (Optional) Media / Press Kit

## 5.2 Footer navigation
- About
- Blog
- Terms of Use
- Privacy Policy
- Comment Policy
- Contact
- Social links (when available)

## 6. Page Specifications
## 6.1 Home page
Purpose: quick identity + credibility + latest content.

Sections:
- Hero section
  - Name + identity line
  - Short mission statement
  - Primary CTA: “Read today’s post”
  - Secondary CTA: “Discover Tass”
- Highlights section
  - 3 to 6 featured domains (education, health, economy, sports, culture, governance)
- Latest post preview
- Recent posts grid (last 6)
- Newsletter/updates opt-in (optional)

## 6.2 About Tass page
Purpose: full character profile.

Sections:
- Who is Tass OUEDRAOGO?
- Mission and civic values
- Communication principles
- What Tass can do (skills/capabilities)
- Safety principles (truthfulness, privacy, respectful speech)

## 6.3 Domains of Interest page
Purpose: structured overview of expertise areas.

Suggested categories:
- Governance and institutions
- Education and youth
- Health and prevention
- Economy and entrepreneurship
- Transport and infrastructure
- Mines and industry
- Sports and football
- Culture and arts
- Digital literacy and AI awareness

Each domain block:
- Why it matters
- Typical topics
- Example articles

## 6.4 Blog listing page
Purpose: browsing and discovery.

Features:
- Reverse chronological feed
- Category filters
- Search by keyword
- Tag filtering
- Pagination
- Featured post card

## 6.5 Blog detail page
Purpose: high-quality reading and discussion.

Elements:
- Title
- Cover image (optional)
- Publication date/time
- Reading time
- Category + tags
- Body content (markdown or rich text)
- “Sources / References” block
- Share actions
- Previous/next post links
- Comment thread

## 6.6 Contact / Submit Topic page
Purpose: collect user topics and feedback.

Fields:
- Name (optional)
- Email or phone (optional)
- Topic title
- Message
- Consent checkbox

## 7. Blog System Specification
## 7.1 Posting model
- Goal: **1 post per day**
- Post status workflow:
  - Draft
  - Review
  - Scheduled
  - Published
  - Archived

## 7.2 Post schema
Required fields:
- `id`
- `slug`
- `title`
- `excerpt`
- `content`
- `cover_image`
- `category`
- `tags[]`
- `author` (default: Tass OUEDRAOGO)
- `language`
- `published_at`
- `updated_at`
- `status`
- `sources[]`
- `seo_title`
- `seo_description`

## 7.3 Editorial rules
- Keep practical and understandable language
- Include references for factual claims where relevant
- Use clear section headings
- End with a constructive next step for readers

## 8. Comment System Specification
## 8.1 Core features
- Readers can post comments under blog posts
- Optional guest comments or account-based comments
- Threaded replies (max depth recommended: 2)
- Sort by newest/top

## 8.2 Moderation model
- Auto-filter for spam, hate, threats, abuse
- Flag/report button for users
- Admin moderation states:
  - pending
  - approved
  - rejected
  - hidden
- Ability to ban abusive IP/account patterns

## 8.3 Community rules display
Public comment policy page with:
- Respectful language requirement
- No violence or harassment
- No disinformation
- Privacy protection

## 9. Design & UX Direction
## 9.1 Visual direction
- Modern, bold, editorial feel
- Not generic template-looking
- Responsive mobile-first design

## 9.2 UI style constraints
- Clear typography hierarchy
- Strong contrast and readability
- Intentional color system inspired by Burkina context (without visual overload)
- Accessible interactive states (hover/focus/active)

## 9.3 UX requirements
- Fast reading flow for blog content
- Sticky or easy navigation
- Clear CTAs
- Minimal friction for commenting

## 10. Accessibility Requirements
- WCAG 2.1 AA target
- Keyboard navigation support
- Alt text for images
- Proper heading hierarchy
- Form labels and validation feedback

## 11. SEO & Discoverability
- Clean URLs (`/blog/post-slug`)
- Meta title/description per page
- Open Graph + Twitter cards
- Structured data for articles (JSON-LD)
- XML sitemap + robots.txt

## 12. Performance Requirements
- Lighthouse target (mobile):
  - Performance >= 85
  - Accessibility >= 90
  - Best Practices >= 90
  - SEO >= 90
- Image optimization and lazy loading
- Caching strategy for static assets

## 13. Security & Compliance
- CSRF/XSS protection for forms/comments
- Rate limit comment submissions
- Input sanitization and HTML escaping
- Audit logs for moderation actions
- Privacy policy and data retention rules

## 14. Admin/CMS Backoffice Requirements
- Create/edit/schedule blog posts
- Manage categories/tags
- Moderate comments
- View simple analytics dashboard (views, comments, top posts)
- Manage static pages (About, Domains, Policy pages)

## 15. Analytics Requirements
Track:
- Page views
- Unique visitors
- Time on post
- Scroll depth (optional)
- Comments per post
- Most read categories

## 16. Technical Delivery Requirements (for website builder)
- Production-ready responsive frontend
- CMS integration (headless or integrated)
- Secure backend for comments/moderation
- Deployment-ready config and environment docs
- Handover documentation

## 17. Suggested MVP Scope (Phase 1)
1. Home, About, Domains, Blog list, Blog detail, Contact
2. Daily post publishing workflow
3. Comment system with moderation queue
4. SEO basics and analytics

## 18. Phase 2 Enhancements
- Multilingual post versions (FR/EN)
- Newsletter automation
- Topic recommendation engine
- “Today in Burkina Faso” digest block
- Public profile cards for recurring themes

## 19. Acceptance Criteria
- Brand identity is consistent with Tass OUEDRAOGO profile
- Daily post publishing is operational
- Comments are functional with moderation
- Mobile and desktop UX are both high quality
- Policies (privacy, terms, comment policy) are published

## 20. Deliverables
- UI design system (colors, typography, components)
- High-fidelity page designs (desktop + mobile)
- Frontend codebase
- CMS/content model
- Moderation/admin panel
- Deployment + runbook documentation
