import type { Castle, ListDef } from '../types';
import {
  countriesMap,
  dataset,
  erasMap,
  formatBuiltYear,
  formatFootprint,
  formatHeight,
  getDefenseTierSummary,
  getGlobalAverages,
  regionsMap,
  statusesMap,
  stylesMap,
} from './db';

export const REGION_GUIDES: Record<string, { overview: string; geography: string; evolution: string }> = {
  'western-europe': {
    overview:
      'Western Europe showcases an extraordinary progression of fortification doctrine—from compact Rhineland cliff keeps and double-walled Occitan cités to opulent Loire Valley hunting châteaux and mathematically rigorous Vauban star fortresses.',
    geography:
      'Major river corridors including the Rhine, Loire, Rhône, Doubs, and upper Danube channeled trade, armies, and stone barges alike, encouraging lords to lock chokepoints along rocky river bends, tidal islets, and bogland frontiers.',
    evolution:
      'When heavy siege cannon overturned tall vertical curtain walls during the sixteenth century, Western European monarchies pivoted sharply: inland castles evolved into ornate palace residences while border strongholds sank low into earth-backed masonry bastions and star cities.',
  },
  'central-eastern-europe': {
    overview:
      'Central and Eastern Europe bridge brick-Gothic monastic strongholds, sprawling royal hill citadels, misty Carpathian border castles, glacial island fortresses, and vast white-stone or red-brick kremlins anchoring river capitals.',
    geography:
      'Open steppe corridors, Baltic marshlands, volcanic karst ridges, and the crescent barrier of the Carpathian Mountains forced engineers to pair wide water moats and massive outer refuges with razor-sharp highland watchposts.',
    evolution:
      'Repeated waves of medieval raids, Teutonic crusades, Ottoman frontier expansion, and early-modern artillery wars created resilient multi-phase complexes where Gothic towers frequently share bedrock with Baroque state apartments and vaulted gunpowder casemates.',
  },
  'british-isles-nordics': {
    overview:
      'The British Isles and Nordic realms chart nearly a millennium of maritime and feudal fortification—anchored by Norman square stone keeps, Edwardian concentric coastal castles, volcanic Scottish crags, and granite island sea bastions.',
    geography:
      'Tidal estuaries, basalt volcanic plugs, narrow Baltic straits like the Øresund, and glacial archipelagos placed naval logistics at the heart of northern European defense, rewarding sites able to supply garrisons directly by water.',
    evolution:
      'From William the Conqueror’s administrative tower-keeps through nineteenth-century harbor batteries, northern fortresses stand out for continuous royal occupancy, compact ashlar masonry built against damp gales, and deeply layered siege histories.',
  },
  'mediterranean-middle-east': {
    overview:
      'The Mediterranean basin and Middle East preserve humanity’s deepest unbroken record of military engineering—uniting concentric Crusader castles, Roman drum-citadels, Nasrid water-court palaces, Ottoman strait forts, and desert mudbrick oasis strongholds.',
    geography:
      'Arid limestone mesas, coastal peninsulas, steep mountain gaps like Syria’s Homs Gap, and caravan edges along the Sahara and Iranian plateau demanded ruthless water harvesting, deep rock-cut cisterns, and smooth sloped stone glacis aprons.',
    evolution:
      'Frequent cultural exchange between Byzantine, Islamic, Hospitaller, Venetian, Spanish, and Ottoman builders accelerated breakthroughs in bent-axis gateways, counterweight trebuchet defense, flanking drum towers, and early artillery bastions.',
  },
  'south-central-asia': {
    overview:
      'South and Central Asia feature some of the world’s largest and most visually dramatic fortifications—spanning multi-hundred-hectare Rajput sandstone plateaus, monumental Mughal river citadels, granite Deccan acropolises, and volcanic-plug sky palaces.',
    geography:
      'Monsoon plains, arid Thar Desert outcrops, and sheer basalt or sandstone mesas shaped expansive self-contained fortress cities capable of sheltering entire royal courts, elephant stables, granaries, temples, and dozens of stepwells inside a single circuit wall.',
    evolution:
      'Indigenous Indian rock-cut fortification principles fused seamlessly with Persian-inspired Mughal symmetry, monumental domed portals, acoustic warning vaults, and—along the Indian Ocean rim—Portuguese and Dutch coral-masonry sea bastions.',
  },
  'east-southeast-asia': {
    overview:
      'East and Southeast Asia display a distinctive synthesis of timber joinery, seismic-resistant battered stone bases, labyrinthine courtyards, rammed-earth Silk Road frontier passes, and soaring Himalayan cliff-palace dzongs.',
    geography:
      'Typhoons, frequent earthquakes, steep volcanic valleys, high-altitude Tibetan basins, and desert corridor chokepoints demanded flexible wood-frame superstructures, copper-reinforced foundations, fireproof lime plaster, and broad hydraulic moats.',
    evolution:
      'During Japan’s Sengoku unification and Korea’s Joseon reforms, engineers rapidly integrated firearms and angled flanking geometry into traditional stone-and-brick ramparts, producing masterpieces like Himeji, Kumamoto, and Suwon’s Hwaseong Fortress.',
  },
  'africa-americas': {
    overview:
      'Africa and the Americas connect royal stone enclosures in the Ethiopian highlands and centuries-old Indian Ocean and Atlantic coastal forts with massive Spanish colonial star bastions, North American garrison forts, and megalithic Andean mountain citadels.',
    geography:
      'Volcanic coastal headlands, narrow river bottlenecks like the St. Lawrence and Hudson–Champlain corridor, deep harbor channels, and sheer 3,000-meter cloud-forest ridges dictated strikingly varied defensive footprints across two vast regions.',
    evolution:
      'Pre-Columbian mortarless stonework designed to defeat earthquakes coexists in the global record alongside Renaissance coral-stone sea castles, shock-absorbing coquina star forts, and subterranean sapping networks engineered against eighteenth-century naval fleets.',
  },
};

export const STYLE_GUIDES: Record<string, { overview: string; masonry: string; weakness: string }> = {
  'medieval-stone': {
    overview:
      'Classic medieval stone castles prioritize vertical advantage, heavy curtain walls, crenellated wall-walks, and formidable keeps built to stop escalade ladders, battering rams, and direct melee assault.',
    masonry:
      'Masons relied on thick rubble-filled core walls faced with dressed ashlar blocks, projecting machicolations for dropping stones or boiling water, portcullis-locked gatehouses, and drum towers that deflected ramming blows better than square corners.',
    weakness:
      'Tall, relatively thin vertical walls proved acutely vulnerable once fifteenth-century cast-iron cannonballs and deep gunpowder sapping mines emerged, forcing survivors either to add low earthen outerworks or pivot into peacetime residences.',
  },
  'concentric-crusader': {
    overview:
      'Concentric fortifications arrange two or more nested rings of ramparts so defenders on the taller inner circuit fire directly over the heads of garrisons fighting along the lower outer wall.',
    masonry:
      'Engineers paired sloped masonry glacis aprons that foiled sappers and reflected projectiles with rounded projecting towers, vaulted arrow-slit galleries, bent-axis entrance ramps, and massive internal water cisterns able to sustain multi-year blockades.',
    weakness:
      'Enormous construction cost and manpower requirements left concentric castles difficult to garrison fully; disciplined besiegers armed with heavy counter-weight trebuchets, mining engineers, or treachery could still breach the perimeter incrementally.',
  },
  'japanese-hirayamajiro': {
    overview:
      'Japanese hirayamajiro (flatland-hill) and mountain-crest castles weave concentric spiral courtyards (maru), narrow blind turning lanes, and soaring multi-tiered tenshu keeps into lethal defensive labyrinths.',
    masonry:
      'Steep dry-stone ishigaki bases curve gently from moderate grades to nearly vertical overhangs (musha-gaeshi) to foil climbers while letting earthquakes dissipate harmlessly without mortar fractures. Above, timber frames coated in thick fireproof white plaster shield archers and matchlock gunners.',
    weakness:
      'Wooden upper superstructures remained susceptible to sustained artillery fires, lightning strikes, and deliberate incendiary attack, while large flatland moat networks required massive garrisons to hold every outer gate against encircling armies.',
  },
  'star-fort-bastion': {
    overview:
      'Trace italienne star forts revolutionized military architecture by sinking masonry low behind angled earthen embankments and projecting triangular bastions that erased every dead angle around the perimeter.',
    masonry:
      'Interlocking geometry let cannons mounted on one bastion sweep the entire face of neighboring walls with grazing enfilade fire, supported by detached triangular ravelins, sunken dry or wet ditches, and gently sloping glacis lawns that hid stonework from direct horizontal bombardment.',
    weakness:
      'Star forts required sprawling ground areas, constant costly maintenance of earthen slopes, and disciplined artillery crews; they remained vulnerable to systematic parallel siege trenches, high-angle explosive mortars, and complete naval isolation.',
  },
  'palace-chateau': {
    overview:
      'Palace-fortresses and châteaux preserve the unmistakable silhouette of moats, corner towers, or hilltop ramparts while subordinating strict military austerity to natural daylight, symmetry, reception halls, and royal display.',
    masonry:
      'Builders pierced former curtain walls with broad mullioned windows, ornate loggias, slate-roofed turrets, gilded stucco vaults, double-helix staircases, and ceremonial gardens—often retaining shallow water ditches primarily for reflection and prestige.',
    weakness:
      'Wide window openings, slender ornamental spires, and ceremonial approaches drastically weakened resistance to disciplined siege artillery, meaning these complexes depended more on regional political stability or nearby citadels than raw armor.',
  },
  'citadel-kremlin': {
    overview:
      'Citadels and kremlins act as fortified cities-within-cities, enclosing royal palaces, cathedrals, mosques, mints, granaries, and armories inside monumental continuous perimeter circuits designed to protect an empire’s nerve center.',
    masonry:
      'Thick perimeter ramparts—executed in red brick, dressed limestone, Agra sandstone, or rammed earth—combine monumental ceremonial gates with closely spaced flanking towers, underground cisterns, and self-sufficient urban districts inside.',
    weakness:
      'Because citadels sit directly beside dense urban populations, internal revolt, civilian starvation during prolonged blockades, treason at postern gates, or nearby elevated artillery positions frequently posed greater threats than direct wall assault.',
  },
  'cliff-hilltop-fort': {
    overview:
      'Cliff and hilltop fortresses turn extreme geology into primary defense, crowning volcanic plugs, isolated sandstone mesas, karst cave mouths, and razor-sharp mountain ridges where sheer vertical rock stops heavy siege engines outright.',
    masonry:
      'Fortification engineers adapted walls organically to rock contours, replacing straight textbook lines with stepped switchback gates, cliff-hugging bastions, rainwater harvesting tanks, and hidden rear tunnel routes carved deep through bedrock.',
    weakness:
      'Remote summit garrisons faced chronic vulnerability to water shortages, winter supply cutoffs, and tight siege encirclements—while determined attackers occasionally scaled unguarded vertical faces at night or built colossal earthen ramps.',
  },
  'colonial-coastal-fort': {
    overview:
      'Colonial and coastal sea forts locked strategic straits, island harbors, and maritime trade hubs by pairing low waterside artillery casemates with landward bastions protecting docks, arsenals, and silver-fleet anchorages.',
    masonry:
      'Depending on local geology, builders used thick sloping granite, coral limestone, volcanic basalt, or shock-absorbing shell stone able to survive salt spray and heavy shipborne broadsides while projecting scorching crossfire across narrow shipping channels.',
    weakness:
      'Coastal batteries depended heavily on secure landward approaches and friendly naval relief; when rival empires captured adjacent high ground overlooking the harbor or starved out sea lanes through blockade, even massive sea bastions fell.',
  },
};

export const ERA_GUIDES: Record<string, string> = {
  ancient:
    'Ancient strongholds erected before 500 CE relied on human-scale logistics, massive monolithic masonry, Cyclopean or polygonal dry-stone fitting, desert mesas, and Roman concrete engineering. Rather than countering firearms, walls defeated battering rams, scaling towers, and prolonged desert thirst through sheer stone mass and elevation.',
  'early-medieval':
    'Early medieval fortifications (500–1065 CE) evolved during era-defining migrations and state consolidation. Strategic hilltop refuges, early royal stone seats, earthen ramparts, and towering sandstone plateaus anchored fledgling kingdoms across Eurasia, Africa, and the pre-Inca Andes long before concentric siege theory reached maturity.',
  'high-medieval':
    'The High Medieval period (1066–1300 CE) marked the golden age of stone castle engineering. Norman keeps, Edwardian coastal fortresses, Crusader concentric strongholds, brick-Gothic monastic capitals, and Ayyubid glacis citadels pushed vertical walls, rounded towers, and overlapping crossfire to unprecedented pre-gunpowder perfection.',
  'late-medieval':
    'Late medieval fortresses (1301–1500 CE) confronted the disruptive dawn of gunpowder siege artillery. Builders thickened curtain walls, carved low gun-ports into base casemates, deepened wet moats, and refined palatial interior comfort alongside iconic silhouettes spanning Transylvania, Iberia, the Kremlin, Rajasthan, and Ming frontier passes.',
  'early-modern':
    'Early modern fortifications (1501–1799 CE) remade global geography around heavy bronze and iron cannon. Angular trace italienne star forts, Japanese dry-stone hirayamajiro castles, Mughal red-sandstone capitals, and Caribbean colonial sea citadels projected state power across oceans while mastering low-profile angled earthen geometry.',
  revival:
    'Revival and modern strongholds (1800–present) split sharply into two traditions: utilitarian harbor masonry bastions built to defend industrial ports against naval bombardment, and soaring Romantic Neo-Gothic royal palaces that reclaimed medieval turrets and silhouettes as enduring symbols of national heritage and imagination.',
};

export const STATUS_GUIDES: Record<string, string> = {
  intact:
    'Intact strongholds retain their core historic ramparts, keeps, or palatial interiors largely unbroken through continuous garrison occupancy, royal stewardship, or sustained heritage maintenance—offering the clearest direct reading of original circulation, sightlines, and craftsmanship.',
  restored:
    'Restored fortresses experienced significant war damage, earthquakes, fires, or centuries of decline before systematic archival reconstruction rebuilt roofs, battlements, gates, or interior halls so visitors can comprehend the full historical defensive silhouette.',
  'partial-ruin':
    'Partial ruins combine imposing standing curtain walls, gatehouses, or tower shells with roofless wards and weathered courtyards. Because later plaster and roofs are gone, scholars can often inspect raw core rubble, arrow-slit vaults, and masonry joints directly.',
  ruin:
    'Ruin sites survive largely as dramatic foundations, broken outer perimeters, earthen earthworks, or rock-cut water engineering—preserving unmasked archaeological footprints that illustrate how builders first sited and shaped fortified landscapes.',
};

export function buildGroupStats(items: Castle[]) {
  const count = items.length;
  const unescoCount = items.filter((c) => c.unesco).length;
  const avgDefense = Math.round(items.reduce((acc, c) => acc + c.defense_score, 0) / Math.max(1, count));
  const avgWalls = Math.round(items.reduce((acc, c) => acc + c.defense_walls, 0) / Math.max(1, count));
  const avgTerrain = Math.round(items.reduce((acc, c) => acc + c.defense_terrain, 0) / Math.max(1, count));
  const avgBarrier = Math.round(items.reduce((acc, c) => acc + c.defense_barrier, 0) / Math.max(1, count));
  const avgRecord = Math.round(items.reduce((acc, c) => acc + c.defense_record, 0) / Math.max(1, count));
  const totalSieges = items.reduce((acc, c) => acc + c.sieges_count, 0);
  const totalFootprintHa = Number(items.reduce((acc, c) => acc + c.footprint_ha, 0).toFixed(1));
  const tallest = [...items].sort((a, b) => b.wall_height_m - a.wall_height_m)[0] ?? null;
  const largest = [...items].sort((a, b) => b.footprint_ha - a.footprint_ha)[0] ?? null;
  const strongest = [...items].sort((a, b) => b.defense_score - a.defense_score || a.rank - b.rank)[0] ?? null;
  const oldest = [...items].sort((a, b) => a.built_year - b.built_year)[0] ?? null;
  const newest = [...items].sort((a, b) => b.built_year - a.built_year)[0] ?? null;
  return {
    count,
    unescoCount,
    avgDefense,
    avgWalls,
    avgTerrain,
    avgBarrier,
    avgRecord,
    totalSieges,
    totalFootprintHa,
    tallest,
    largest,
    strongest,
    oldest,
    newest,
  };
}

export function buildCastleFaqs(castle: Castle): Array<{ q: string; a: string }> {
  const region = regionsMap.get(castle.region_id);
  const style = stylesMap.get(castle.style_id);
  const era = erasMap.get(castle.era_id);
  const status = statusesMap.get(castle.status_id);

  const faqs: Array<{ q: string; a: string }> = [
    {
      q: `Where is ${castle.name} located and when was it built?`,
      a: `${castle.name} stands in ${castle.city_region}, ${castle.country_name} (${region?.name ?? castle.region_name}), at ${castle.lat.toFixed(3)}°, ${castle.lon.toFixed(3)}°. Its defining construction phase spans ${castle.built_display}, anchored around ${formatBuiltYear(castle.built_year)} in the ${era?.name ?? castle.era_id} era.`,
    },
    {
      q: `What is ${castle.name}’s Siege & Defense Rating?`,
      a: `${castle.name} earns ${castle.defense_score}/100 (${castle.defense_tier} tier), ranking #${castle.defense_rank} out of ${dataset.counts.castles} profiled strongholds. Its four sub-scores are ${castle.defense_walls}/25 for Walls & Masonry, ${castle.defense_terrain}/25 for Natural Terrain, ${castle.defense_barrier}/25 for Moat/Cliff/Curtain Barriers, and ${castle.defense_record}/25 for Siege Resilience.`,
    },
    {
      q: `How tall and large is ${castle.name}?`,
      a: `Its primary documented wall or keep height reaches ${formatHeight(castle.wall_height_m)} (ranking #${castle.height_rank} globally in this atlas), while the fortified precinct covers approximately ${formatFootprint(castle.footprint_ha)} (#${castle.footprint_rank} overall).`,
    },
    {
      q: `What architectural style defines ${castle.name}?`,
      a: `${castle.name} is classified under ${style?.name ?? castle.style_id} and currently carries a preservation status of ${status?.name ?? castle.status_id}. ${castle.architectural_note}`,
    },
    {
      q: `What sieges or military conflicts shaped ${castle.name}?`,
      a: `${castle.sieges_count === 0 ? 'There are no major recorded sieges against the current structure.' : `Historical chronicles record roughly ${castle.sieges_count} notable siege${castle.sieges_count === 1 ? '' : 's'} or major military assaults involving the site.`} ${castle.siege_history}`,
    },
  ];

  faqs.push({
    q: `Is ${castle.name} a UNESCO World Heritage Site?`,
    a: castle.unesco
      ? `Yes. ${castle.name} holds UNESCO World Heritage recognition as part of its inscription highlighting outstanding universal architectural, military, or cultural heritage value.`
      : `No. ${castle.name} is not currently listed as an individual UNESCO World Heritage Site, though it remains a major protected national monument and historical reference landmark.`,
  });

  return faqs;
}

export function buildCastleEditorial(castle: Castle) {
  const globalAvg = getGlobalAverages();
  const region = regionsMap.get(castle.region_id);
  const style = stylesMap.get(castle.style_id);
  const era = erasMap.get(castle.era_id);
  const status = statusesMap.get(castle.status_id);

  const pillars = [
    { label: 'Walls & Masonry', value: castle.defense_walls },
    { label: 'Natural Terrain', value: castle.defense_terrain },
    { label: 'Barrier Layers (Moat/Cliff/Curtain)', value: castle.defense_barrier },
    { label: 'Siege Resilience Record', value: castle.defense_record },
  ].sort((a, b) => b.value - a.value);

  const strongest = pillars[0];
  const weakest = pillars[pillars.length - 1];
  const diff = castle.defense_score - globalAvg.defense;
  const comparisonPhrase =
    diff > 4
      ? `${diff} points above the global atlas average of ${globalAvg.defense}/100`
      : diff < -4
        ? `${Math.abs(diff)} points below the global atlas average of ${globalAvg.defense}/100`
        : `broadly aligned with the global atlas average of ${globalAvg.defense}/100`;

  const tacticalAnalysis = `${castle.name} achieves a composite Defense Score of ${castle.defense_score}/100 (${castle.defense_tier} tier), placing it ${comparisonPhrase}. ${getDefenseTierSummary(castle.defense_tier)} Its single strongest defensive pillar is ${strongest.label} (${strongest.value}/25), while ${weakest.label} (${weakest.value}/25) represents its clearest relative exposure when measured against pure military peer citadels. At ${formatFootprint(castle.footprint_ha)} with vertical ramparts or keep profiles rising to ${formatHeight(castle.wall_height_m)}, it ranks #${castle.footprint_rank} in footprint area, #${castle.height_rank} in height, and #${castle.age_rank} by earliest surviving structural date across the ${dataset.counts.castles}-site atlas.`;

  return {
    tacticalAnalysis,
    styleGuide: STYLE_GUIDES[castle.style_id] ?? STYLE_GUIDES['medieval-stone'],
    eraGuide: ERA_GUIDES[castle.era_id] ?? ERA_GUIDES['high-medieval'],
    statusGuide: STATUS_GUIDES[castle.status_id] ?? STATUS_GUIDES.intact,
    regionGuide: REGION_GUIDES[castle.region_id] ?? REGION_GUIDES['western-europe'],
    labels: {
      region: region?.name ?? castle.region_name,
      style: style?.name ?? castle.style_id,
      era: era?.name ?? castle.era_id,
      status: status?.name ?? castle.status_id,
    },
  };
}

export function buildGroupFaqs(
  kind: 'region' | 'style' | 'era' | 'status' | 'country',
  name: string,
  items: Castle[]
): Array<{ q: string; a: string }> {
  const stats = buildGroupStats(items);
  const globalAvg = getGlobalAverages();
  const sampleNames = items.slice(0, 5).map((c) => c.name).join(', ');
  const delta = stats.avgDefense - globalAvg.defense;
  const deltaText =
    delta > 0 ? `${delta} points above` : delta < 0 ? `${Math.abs(delta)} points below` : 'equal to';

  const faqs: Array<{ q: string; a: string }> = [
    {
      q: `How many ${kind === 'country' ? `castles and fortresses in ${name}` : `${name} sites`} are profiled in Castle Index?`,
      a: `This ${kind} dossier catalogs ${stats.count} profiled stronghold${stats.count === 1 ? '' : 's'} (${stats.unescoCount} UNESCO-recognized), including ${sampleNames}${items.length > 5 ? ', and additional peer fortresses in the table below' : ''}.`,
    },
    {
      q: `What is the average Defense Score for ${name}?`,
      a: `The group averages ${stats.avgDefense}/100—${deltaText} the global atlas average of ${globalAvg.defense}/100. Component averages stand at ${stats.avgWalls}/25 for Walls & Masonry, ${stats.avgTerrain}/25 for Natural Terrain, ${stats.avgBarrier}/25 for Barriers, and ${stats.avgRecord}/25 for Siege Resilience.`,
    },
  ];

  if (stats.tallest && stats.largest) {
    faqs.push({
      q: `Which ${kind === 'country' ? 'site in ' + name : name + ' castle'} ranks tallest and largest?`,
      a: `${stats.tallest.name} reaches the tallest documented vertical profile at ${formatHeight(stats.tallest.wall_height_m)}, while ${stats.largest.name} spans the widest fortified footprint at ${formatFootprint(stats.largest.footprint_ha)}.`,
    });
  }

  if (stats.oldest && stats.strongest) {
    faqs.push({
      q: `Which stronghold is the oldest and which leads by defensive rating?`,
      a: `${stats.oldest.name} anchors the earliest foundation (${stats.oldest.built_display}), while ${stats.strongest.name} posts the top composite Siege & Defense Score at ${stats.strongest.defense_score}/100 (${stats.strongest.defense_tier}). Combined, these sites account for ${stats.totalSieges} recorded historic sieges.`,
    });
  }

  return faqs;
}

export function buildGroupEditorial(
  kind: 'region' | 'style' | 'era' | 'status' | 'country',
  id: string,
  name: string,
  items: Castle[]
): string[] {
  const stats = buildGroupStats(items);
  const globalAvg = getGlobalAverages();
  const paragraphs: string[] = [];

  if (kind === 'region') {
    const g = REGION_GUIDES[id];
    if (g) {
      paragraphs.push(g.overview, g.geography, g.evolution);
    }
  } else if (kind === 'style') {
    const g = STYLE_GUIDES[id];
    if (g) {
      paragraphs.push(g.overview, g.masonry, g.weakness);
    }
  } else if (kind === 'era') {
    if (ERA_GUIDES[id]) paragraphs.push(ERA_GUIDES[id]);
    paragraphs.push(
      `Across the ${stats.count} ${name} strongholds in this collection, builders navigated evolving siege engines, masonry supply chains, and territorial borders. Their combined footprint totals ${stats.totalFootprintHa.toLocaleString('en-US')} hectares with ${stats.totalSieges} documented historic sieges.`
    );
  } else if (kind === 'status') {
    if (STATUS_GUIDES[id]) paragraphs.push(STATUS_GUIDES[id]);
    paragraphs.push(
      `Sites classified as ${name} span multiple continents and centuries—from ancient dry-stone ruins to preserved royal residences. Comparing their defense averages (${stats.avgDefense}/100 vs. the global mean of ${globalAvg.defense}/100) highlights how survival correlates with ongoing royal patronage, peacetime geography, and modern restoration investment.`
    );
  } else if (kind === 'country') {
    const country = countriesMap.get(id);
    const region = country ? regionsMap.get(country.region_id) : undefined;
    if (country && REGION_GUIDES[country.region_id]) {
      paragraphs.push(REGION_GUIDES[country.region_id].overview);
      paragraphs.push(REGION_GUIDES[country.region_id].geography);
    }
    const summaryText = items
      .slice(0, 3)
      .map((c) => `${c.name} (${c.city_region}, ${c.built_display}): ${c.summary} ${c.siege_history}`)
      .join(' ');
    paragraphs.push(
      `Within ${name}${region ? ` (${region.name})` : ''}, Castle Index tracks ${stats.count} major stronghold${stats.count === 1 ? '' : 's'} totaling ${stats.totalFootprintHa.toLocaleString('en-US')} hectares, with an average Siege & Defense Rating of ${stats.avgDefense}/100. ${summaryText}`
    );
  }

  if (stats.strongest && stats.tallest && stats.largest) {
    paragraphs.push(
      `Quantitative snapshot for ${name}: ${stats.unescoCount} of ${stats.count} profiled site${stats.count === 1 ? ' is' : 's are'} UNESCO-inscribed. ${stats.strongest.name} leads in defensive scoring (${stats.strongest.defense_score}/100, ${stats.strongest.defense_tier}), ${stats.tallest.name} reaches the greatest documented height (${formatHeight(stats.tallest.wall_height_m)}), and ${stats.largest.name} occupies the largest footprint (${formatFootprint(stats.largest.footprint_ha)}).`
    );
  }

  return paragraphs;
}

export function buildListEditorial(list: ListDef, items: Castle[]): {
  paragraphs: string[];
  faqs: Array<{ q: string; a: string }>;
} {
  const stats = buildGroupStats(items);
  const top = items[0];
  const second = items[1];
  const regionsRepresented = new Set(items.map((c) => c.region_name));
  const stylesRepresented = new Set(items.map((c) => stylesMap.get(c.style_id)?.name ?? c.style_id));

  const paragraphs = [
    `${list.description} Across this curated top ten selection, the average Siege & Defense Score reaches ${stats.avgDefense}/100 (Walls ${stats.avgWalls}/25, Terrain ${stats.avgTerrain}/25, Barriers ${stats.avgBarrier}/25, Record ${stats.avgRecord}/25), with ${stats.unescoCount} of ${items.length} entries carrying UNESCO World Heritage status.`,
    `${top ? `${top.name} (${top.country_name}) leads this ranking at ${list.getMetric(top)}, ` : ''}${second ? `followed directly by ${second.name} (${second.country_name}) at ${list.getMetric(second)}. ` : ''}Together, the ten featured fortresses cover ${regionsRepresented.size} world region${regionsRepresented.size === 1 ? '' : 's'} (${Array.from(regionsRepresented).join(', ')}) and ${stylesRepresented.size} distinct architectural tradition${stylesRepresented.size === 1 ? '' : 's'}, accumulating ${stats.totalSieges} documented historic sieges and ${stats.totalFootprintHa.toLocaleString('en-US')} combined hectares of fortified ground.`,
    `Military historians read comparative rankings like this alongside site-specific geography rather than in isolation. A cliff-locked medieval fortress optimized to defeat trebuchets solves an utterly different physics problem from a flatland Dutch star city designed to swallow iron cannonballs, yet both achieve tactical superiority within their respective technological eras.`,
  ];

  const faqs = [
    {
      q: `Which stronghold ranks #1 on ${list.title}?`,
      a: top
        ? `${top.name} in ${top.city_region}, ${top.country_name} takes the #1 spot with ${list.getMetric(top)} and an overall Defense Score of ${top.defense_score}/100 (${top.defense_tier}).`
        : 'This collection currently contains no matching entries.',
    },
    {
      q: `How is the ${list.title} collection sorted?`,
      a: `${list.description} Rankings draw exclusively from normalized primary metrics stored in the Castle Index SQLite build (${dataset.counts.castles} total sites).`,
    },
    {
      q: `What architectural styles appear most prominently here?`,
      a: `This top ten draws from ${Array.from(stylesRepresented).join(', ')}—reflecting ${stats.count} distinct historical responses to terrain, water access, and evolving siege artillery.`,
    },
  ];

  return { paragraphs, faqs };
}

export const HOME_FAQS: Array<{ q: string; a: string }> = [
  {
    q: 'How is the 100-point Siege & Defense Rating calculated?',
    a: 'Every fortress is scored across four independent 1–25 pillars summed into a 0–100 rating: Walls & Masonry (thickness, glacis slopes, flanking towers, stone or brick resilience), Natural Terrain (cliffs, islands, volcanic plugs, mountain passes), Barrier Layers (moats, concentric curtain rings, ditches, hidden approaches), and Siege Resilience Record (documented performance against assaults, blockades, and artillery).',
  },
  {
    q: 'What do the four tactical tiers mean?',
    a: 'Strongholds scoring 88–100 earn Impregnable tier; 78–87 earn Bastion; 65–77 earn Formidable; and scores under 65 are designated Palatial—typically reflecting Renaissance châteaux or Romantic Revival palaces built for courtly splendor rather than prolonged siege warfare.',
  },
  {
    q: 'How are castles categorized across styles, eras, and statuses?',
    a: 'Castle Index normalizes every site into 7 geographic regions, 8 architectural styles (from Concentric Crusader and Japanese Hirayamajiro to Star Fort & Bastion), 6 historical eras (Ancient through Revival & Modern), and 4 preservation statuses (Intact, Restored, Partial Ruin, Ruin).',
  },
  {
    q: 'Where does Castle Index source its coordinates and cross-links?',
    a: 'Coordinates, dimensions, built dates, and historical summaries are compiled from standard architectural references and encyclopedic records, plotted on Natural Earth 110m vector geometry. Curated cross-links connect overlapping sites to Landmark Index, Leader Index, and Mountain Index.',
  },
];
