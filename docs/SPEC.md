# MOMENT — Project Specification

## Product vision
MOMENT is a premium, all-in-one wedding and event planning marketplace where customers can discover, compare, shortlist, enquire about and book vendors and services.

**Tagline:** Every Celebration, One Destination.

## Design direction
Use a light luxury editorial wedding aesthetic:
- Warm Ivory `#FAF8F3`
- Royal Blue `#173B5B`
- Champagne Gold `#C9A66B`
- White `#FFFFFF`
- Powder Blue `#DCE6EB`
- Soft Beige `#E9E1D8`
Use elegant serif headings, clean sans-serif body text, generous whitespace, premium wedding photography, refined cards and responsive layouts. Avoid a dark generic SaaS-dashboard look.

## Main navigation
Home, Vendors, Wedding Ideas, Trips, Planning, Search, Login/Sign Up, List Your Business.

## Vendor categories
Wedding venues; photographers and videographers; makeup artists; caterers; mehendi designers; decorators; wedding planners; bridal designers; jewellery; invitation designers; DJ and anchor; artists and entertainment; choreographers; marriage pandits; wedding car rental; gifts and wedding favours.

## Core features
1. Homepage with hero search, categories, featured vendors, locations, inspiration, trips, testimonials and calls to action.
2. Marketplace search by city, locality, category, budget, event date, capacity, rating and availability.
3. Vendor profiles with business details, gallery, services, packages, prices, location, reviews and enquiry/booking actions.
4. Enquiries, venue visits, appointments, booking requests, statuses and notifications.
5. Customer dashboard for profile, saved vendors, enquiries, bookings, visits, reviews and planning.
6. Vendor dashboard for profile, services, packages, gallery, enquiries, bookings and analytics.
7. Admin dashboard for users, vendor approvals, categories, locations, bookings, reviews and content.
8. Wedding planning checklist, budget and expenses, event schedule, saved ideas and collections.
9. Wedding Ideas for themes, outfits, Haldi, Mehendi, mandap, stage, reception, Sangeet and invitations.
10. Trips for honeymoon, destination weddings, getaways, hotels, packages and itineraries.
11. Reviews with 1–5 stars, text, optional photos, helpful votes, vendor responses and moderation. Verified review status must require an eligible completed booking.

## Location architecture
Use a database-driven hierarchy: country → state → city/region → locality → vendor. Support adding locations through admin tools without code changes. Start with Bangalore and expand across India using `locations.md`.

## Technology
Next.js, React, TypeScript, Tailwind CSS, Lucide icons, Supabase PostgreSQL, Supabase Auth and Storage, Git/GitHub and Vercel. Add Razorpay in test mode only after core booking flows are ready. Use environment variables for secrets.

## Suggested data entities
Profiles, customers, vendors, roles, categories, locations, vendor_services, vendor_packages, vendor_images, enquiries, bookings, booking_visits, shortlists, reviews, review_responses, wedding_plans, wedding_tasks, wedding_expenses, wedding_ideas, saved_ideas, trips, saved_trips and notifications.

## Security and data integrity
- Apply Supabase Row Level Security to all user-specific and sensitive tables.
- Customers can access only their own private records.
- Vendors can access only their own vendor records and relevant enquiries/bookings.
- Admin privileges must be assigned securely and never from an untrusted client-side field.
- Never expose service-role keys in browser code.
- Do not fabricate vendor identities, prices, ratings, reviews, availability or verification.
- Mark imported research data as unverified until checked and permission to publish is obtained.
- Preserve source URLs and data-check dates.
- Validate all forms and handle loading, empty and error states.

## Development phases
1. Design system, homepage and navigation.
2. Authentication and customer/vendor/admin roles.
3. Categories, locations and initial venue data import.
4. Vendor listings, locality filters, search and profiles.
5. Enquiries, visits, bookings and notifications.
6. Customer/vendor dashboards and reviews.
7. Planning tools, wedding ideas and trips.
8. Admin panel and Razorpay test-mode integration.
9. Testing, security, accessibility, performance and deployment.

Build one phase at a time. After each phase, test in the browser, fix failures, summarise changes and stop for approval before the next phase.

## Delivery
Provide maintainable source code, database migrations, `.env.example`, README setup instructions, integration notes, testing instructions and deployment documentation.
