# Lombok visitor routes, 17 December 2026

The deployable site is the checked-in HTML, CSS, JS and data. Earlier November page generators describe earlier snapshots. Do not regenerate the whole site from those snapshots without porting the newer visitor routes. Preserve the Kuara profile, the Flowers & Fire galleries and the availability limits in each listing.

## Agenda maintenance
Check the live studio links in data/agenda.json each week. Run python3 scripts/check-agenda-dates.py to list sources due for review. Timed entries with matching validFrom and validUntil are single dates from the current Zora and Flowers & Fire timetables. Keep those dates bounded. Ola Ola's published weekly schedule was checked 17 December and needs a fresh review by 16 January. Expired entries give way to live studio links. The new retreat and training dates come from the Xanadu immersion and Mana training pages linked in each event. No booking capacity is inferred.

Edit data/agenda.json and run python3 scripts/render-agenda-data.py. Run node scripts/test-practice-agenda.cjs and python3 scripts/check-practice-guides.py before deployment. Review future profile links when their last dated programme ends.

## Map checks
Pins are orientation points only. Shanti and Ingeborg meet by arrangement. Cocoon's address and contact information remain on the profile. Its former point was not corroborated. Do not assign a generic town-centre pin.

- The source pages for Ashtari, Kuara, My Spa, H2O, Slow Spa and Ola Ola include coordinates or map links. Rascals, Flowers & Fire Yoga Garden and Zora link to named markers. Gili Yoga uses the Freedive Gili entrance. Xanadu uses the Boutique Retreat location shown on the operator's contact page. Verify the property for each visit.
- The Puri Mas Spa Resort point in Kerandangan is OpenStreetMap node 2678339554. XENO FIT is node 13137667911. The map displays OpenStreetMap attribution.
- GLAZE uses the location listed by Tripadvisor for Glaze Spa Lombok. Ikara uses the published short plus code 47JJ+J2H, Kuta. Travelmyth lists coordinates for Mana Retreat, Villa Sunset Beach and Selong Selo Resort. maoMeno uses the public resortspa.net listing. Seri Resort uses the resort listing on Bali Expert Guide. Confirm access at reception. No supplier endorsement or entrance-level survey is implied.
- The public provider data and browser feed must agree. Keep the two review-only profiles out of the directory.
