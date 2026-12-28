import { Link } from 'react-router-dom';
import { dataset } from '../data/db';

const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL ?? 'maciej.ciupa@dinoindex.fun';

export function AboutPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Reference Charter &amp; Methodology</p>
        <h1>About Castles &amp; Fortresses Index</h1>
        <p>
          Castles &amp; Fortresses Index is an open-data global reference atlas profiling{' '}
          <strong>{dataset.counts.castles} iconic historic strongholds</strong> across{' '}
          <strong>{dataset.counts.countries} countries</strong> and seven geographic regions. Built as part of the{' '}
          <a href="https://mainindex.fun">mainindex.fun</a> reference network, it approaches military architecture as a
          measurable engineering record rather than a romantic postcard list.
        </p>

        <h2>Normalized Dataset Architecture</h2>
        <p>
          Every castle, citadel, kremlin, château, and star fortress in the atlas originates in normalized relational
          CSV tables compiled into SQLite with strict foreign-key and numeric range checks. Measurements distinguish
          primary vertical wall or keep heights (in meters and feet) from enclosed fortified precinct areas (in
          hectares and acres), UNESCO inscription status, architectural style, historical era, preservation state, and
          recorded siege counts.
        </p>

        <h2>The 4-Axis Siege &amp; Defense Rating</h2>
        <p>
          To compare diverse defensive traditions fairly, each stronghold receives four independent 1–25 scores summed
          to a 100-point composite rating: <strong>Walls &amp; Masonry</strong> measures wall mass, flanking geometry,
          glacis slopes, and material resilience; <strong>Natural Terrain</strong> credits cliffs, basalt plugs, tidal
          islands, and mountain passes; <strong>Barrier Layers</strong> captures wet/dry moats, concentric curtain
          rings, and winding kill-zone approaches; and <strong>Siege Resilience</strong> reflects documented survival
          under historical assaults and artillery fire.
        </p>
        <p>
          Composite scores sort sites into four clear tactical tiers: <em>Impregnable</em> (88–100), <em>Bastion</em>{' '}
          (78–87), <em>Formidable</em> (65–77), and <em>Palatial</em> (below 65). Ratings are editorial comparative
          assessments designed to spark historical inquiry, not modern structural evaluations.
        </p>

        <h2>Sources, Mapping &amp; Network Links</h2>
        <p>
          Historical narratives, dimensions, foundation dates, and coordinates are synthesized from standard
          architectural histories, conservation registries, UNESCO World Heritage inscriptions, and Wikipedia entries.
          Interactive world and regional maps render client-side from Natural Earth 110m vector boundaries via{' '}
          <code>d3-geo</code> and <code>topojson-client</code>, linking directly to OpenStreetMap for closer street and
          topographic inspection. Where sites overlap with companion indexes, curated cross-links connect readers to{' '}
          Landmark Index, Leader Index, and Mountain Index.
        </p>
        <p>
          Spotted an incorrect date, updated restoration status, or missing fortress dimension? Please reach out via
          our <Link to="/contact/">Contact page</Link>.
        </p>
      </article>
    </div>
  );
}

export function ContactPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Corrections &amp; Suggestions</p>
        <h1>Contact Castles &amp; Fortresses Index</h1>
        <p>
          We welcome historical corrections, updated measurement sources, UNESCO status changes, broken cross-link
          reports, and nominations for future castles, citadels, or coastal forts across underrepresented regions.
        </p>
        <h2>How to Reach Us</h2>
        <ul>
          <li>
            Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </li>
          <li>
            GitHub Issues:{' '}
            <a href="https://github.com/mac9001/castle-index/issues" target="_blank" rel="noreferrer">
              mac9001/castle-index
            </a>
          </li>
        </ul>
        <h2>What Helps Speed Up Corrections</h2>
        <p>
          Because every castle page builds automatically from our normalized CSV tables in <code>db/seed/</code>, the
          fastest way to verify a change is to include the castle URL or ID slug, the specific field to update (such as
          wall height, enclosed footprint, recorded siege count, foundation year, or preservation status), and a public
          reference link such as an official monument website, UNESCO inscription sheet, or peer-reviewed architectural
          source.
        </p>
        <h2>Editorial Review &amp; Scope</h2>
        <p>
          Castles &amp; Fortresses Index focuses on permanent historic fortifications—including medieval stone castles,
          concentric Crusader strongholds, Japanese hirayamajiro keeps, trace italienne star forts, royal kremlins,
          palace-châteaux with fortified origins, and colonial coastal batteries. Modern twentieth-century concrete
          bunkers and private residential estates lacking historical fortification context fall outside the current
          scope.
        </p>
        <h2>Data &amp; Network Inquiries</h2>
        <p>
          Our team reviews submissions in batches as part of maintaining the wider{' '}
          <a href="https://mainindex.fun">mainindex.fun</a> reference network. If you spot a broken cross-link to
          Landmark Index, Leader Index, or Mountain Index, or wish to suggest additional historical maps, conservation
          citations, or English transliteration refinements, please note the exact URL slug in your subject line so we
          can reproduce and verify the update quickly.
        </p>
        <p>
          All feedback sent by email is read solely to improve the atlas and answer your inquiry; we never sell, share,
          or add reader addresses to marketing mailing lists. Explore our{' '}
          <Link to="/privacy/">Privacy Policy</Link> and <Link to="/terms/">Terms of Use</Link> for full site policies,
          or return to the <Link to="/castles/">complete directory</Link>.
        </p>
      </article>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Site Policies</p>
        <h1>Privacy Policy</h1>
        <p>
          <em>Last updated: December 2026.</em>
        </p>
        <p>
          Castles &amp; Fortresses Index is a static informational reference website operated as part of the{' '}
          <a href="https://mainindex.fun">mainindex.fun</a> network. We do not offer user accounts, comment boards,
          checkout flows, or personal data submission forms inside the site interface.
        </p>
        <h2>Log Files &amp; Hosting Infrastructure</h2>
        <p>
          Our static HTML, stylesheet, and vector assets are delivered through Cloudflare Workers static assets. Like
          virtually all web hosts, Cloudflare may process standard transient network metadata—such as IP addresses,
          requested URLs, browser types, and timestamps—strictly to deliver pages reliably, prevent abusive traffic, and
          maintain network security.
        </p>
        <h2>Analytics &amp; Advertising Services</h2>
        <p>
          When enabled on the production domain via build-time environment configuration, this site may load Google Tag
          Manager, Google Analytics 4, and Google AdSense. Those third-party services may place cookies or read
          browser identifiers to measure aggregate page traffic and display relevant advertising in accordance with
          Google’s privacy policies. You can adjust cookie handling directly in your browser settings or manage Google
          ad personalization preferences through Google’s account controls.
        </p>
        <h2>External Reference Links</h2>
        <p>
          Castle dossiers include outbound links to Wikipedia, OpenStreetMap, and sibling sites inside the mainindex.fun
          network. Visiting an external domain transfers you to that site’s independent privacy policy and terms.
        </p>
        <h2>Children’s Privacy &amp; Regional Rights</h2>
        <p>
          Because this website collects no account profiles, user uploads, or newsletter signups, it does not knowingly
          gather personal information from children or maintain persistent visitor dossiers. Readers located in regions
          with data-protection statutes—such as the EEA, United Kingdom, or California—may manage third-party cookies
          directly through browser privacy controls or request deletion of any voluntary email correspondence sent to us.
        </p>
        <h2>Email Correspondence &amp; Policy Updates</h2>
        <p>
          If you voluntarily email us regarding a historical correction or technical issue, your address and message
          content are used solely to review and respond to that request. We may revise this policy when hosting
          configurations or analytics integrations change, reflecting the newest revision date at the top of this page.
          Questions may be sent through our <Link to="/contact/">Contact page</Link>.
        </p>
      </article>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Site Policies</p>
        <h1>Terms of Use</h1>
        <p>
          <em>Last updated: December 2026.</em>
        </p>
        <p>
          Welcome to Castles &amp; Fortresses Index. By accessing or browsing this website, you agree to use its
          contents solely for lawful educational, historical, travel-planning, and informational reference purposes.
        </p>
        <h2>Informational Nature &amp; Accuracy</h2>
        <p>
          Dimensions, wall and keep heights, hectare footprints, siege tallies, historical summaries, and 4-axis Siege
          &amp; Defense Ratings are compiled from public geographic and architectural references for comparative study.
          Because historic fortresses evolved across multiple centuries and measurements vary by source methodology
          (such as including outer earthworks versus inner masonry cores), figures should be treated as informed
          estimates rather than surveyed engineering certifications.
        </p>
        <h2>Travel Safety &amp; Site Access</h2>
        <p>
          Castle Index does not provide live opening hours, ticket availability, structural safety warnings, or official
          navigation instructions. Always confirm access rules, restoration closures, steep-cliff cautions, and local
          conditions directly with national heritage agencies or site operators before visiting any monument.
        </p>
        <h2>Intellectual Property, Reuse &amp; Attribution</h2>
        <p>
          The website source code is licensed under the MIT License (Copyright © 2026 Maciej / mac9001). Compiled
          factual data draws upon public historical knowledge, while Natural Earth map geometries are in the public
          domain. You may link freely to any route or dossier across the atlas, quote brief factual excerpts with
          attribution, or inspect the repository structure when building educational resources. Automated scraping that
          disrupts hosting availability or misrepresents our editorial ratings as official heritage certifications is
          not permitted.
        </p>
        <h2>Changes &amp; Limitation of Liability</h2>
        <p>
          We may update these terms, dataset records, and defensive scoring formulas periodically as new historical
          research or corrections arrive. The site is provided “as is” without warranties of any kind, whether express
          or implied, including fitness for a particular travel, academic, or commercial purpose. Direct questions or
          correction notices to our <Link to="/contact/">Contact page</Link>, or review our{' '}
          <Link to="/privacy/">Privacy Policy</Link> and <Link to="/about/">About page</Link>.
        </p>
      </article>
    </div>
  );
}
