const VALID_SPORTS = ['climbing', 'ski'];
const VALID_ROLES = ['host', 'seeker'];
const VALID_ROOM_TYPES = ['private_room', 'shared_room', 'flexible'];
const VALID_STATUSES = ['open', 'filled'];
const VALID_TAGS = [
  'crashpads_ok',
  'carpool',
  'pet_friendly',
  'quiet',
  'kitchen',
  'wifi',
  'awd_chains',
  'ski_storage',
  'hot_tub',
  'ikon_epic'
];

const LOCATION_CATALOG = {
  climbing: [
    { name: 'Bishop', sub: 'California · Buttermilks / Happy Boulders', popular: true, aliases: ['bishop', 'buttermilks', 'happy boulders', 'sad boulders', 'owens river gorge', 'org'] },
    { name: 'Red Rocks', sub: 'Nevada · Las Vegas / 红岩', popular: true, aliases: ['red rock', 'red rocks', 'red rock canyon', 'calico', '红岩'] },
    { name: 'Red River Gorge', sub: 'Kentucky · RRG', popular: true, aliases: ['red river gorge', 'rrg', 'red river', 'slade'] },
    { name: 'Joshua Tree', sub: 'California · J-Tree / 约书亚树', popular: true, aliases: ['joshua tree', 'jtree', 'j-tree', '约书亚树'] },
    { name: 'New River Gorge', sub: 'West Virginia · NRG', popular: false, aliases: ['new river gorge', 'nrg', 'new river', 'fayetteville', 'summersville'] },
    { name: 'Yosemite', sub: 'California · Valley / Tuolumne / 优胜美地', popular: false, aliases: ['yosemite', 'yosemite valley', 'tuolumne', '优胜美地'] },
    { name: 'Hueco Tanks', sub: 'Texas · El Paso', popular: false, aliases: ['hueco', 'hueco tanks'] },
    { name: "Joe's Valley", sub: 'Utah · Orangeville', popular: false, aliases: ['joes valley', "joe's valley", 'joes'] },
    { name: 'Smith Rock', sub: 'Oregon · Terrebonne', popular: false, aliases: ['smith rock', 'smith'] },
    { name: 'Indian Creek', sub: 'Utah · Moab', popular: false, aliases: ['indian creek', 'moab'] },
    { name: 'Rifle', sub: 'Colorado · Rifle Mountain Park', popular: false, aliases: ['rifle', 'rifle mountain park'] },
    { name: 'RMNP / Chaos Canyon', sub: 'Colorado · Estes Park', popular: false, aliases: ['rmnp', 'rocky mountain', 'chaos canyon', 'estes park'] },
    { name: 'Rumney', sub: 'New Hampshire', popular: false, aliases: ['rumney'] },
    { name: 'The Gunks', sub: 'New York · New Paltz', popular: false, aliases: ['gunks', 'the gunks', 'shawangunks', 'new paltz'] },
    { name: 'Chattanooga', sub: 'Tennessee · Stone Fort / Rocktown / HP40', popular: false, aliases: ['chattanooga', 'stone fort', 'lrc', 'little rock city', 'rocktown', 'hp40'] },
    { name: 'Squamish', sub: 'BC, Canada', popular: false, aliases: ['squamish'] },
    { name: 'El Potrero Chico', sub: 'Mexico · EPC', popular: false, aliases: ['el potrero chico', 'potrero chico', 'epc'] },
    { name: 'Fontainebleau', sub: 'France · Bleau / 枫丹白露', popular: false, aliases: ['fontainebleau', 'font', 'bleau', '枫丹白露'] },
    { name: 'Kalymnos', sub: 'Greece', popular: false, aliases: ['kalymnos'] },
    { name: 'Yangshuo / 阳朔', sub: 'Guangxi, China', popular: false, aliases: ['yangshuo', '阳朔'] },
    { name: 'Getu / 格凸', sub: 'Guizhou, China', popular: false, aliases: ['getu', '格凸'] },
    { name: 'Liming / 黎明', sub: 'Yunnan, China', popular: false, aliases: ['liming', '黎明'] }
  ],
  ski: [
    { name: 'Tahoe / 太浩湖', sub: 'CA/NV · Palisades / Northstar / Heavenly', popular: true, aliases: ['tahoe', 'lake tahoe', '太浩湖', 'palisades', 'northstar', 'heavenly', 'kirkwood', 'truckee', 'south lake tahoe'] },
    { name: 'Mammoth', sub: 'California · Mammoth Lakes / 猛犸山', popular: true, aliases: ['mammoth', 'mammoth lakes', 'mammoth mountain', '猛犸山'] },
    { name: 'Park City / SLC', sub: 'Utah · Cottonwoods / Snowbird / Alta', popular: true, aliases: ['park city', 'slc', 'salt lake', 'cottonwood', 'snowbird', 'alta', 'brighton', 'solitude', 'deer valley', '盐湖城'] },
    { name: 'Whistler', sub: 'BC, Canada · Blackcomb / 惠斯勒', popular: true, aliases: ['whistler', 'blackcomb', '惠斯勒'] },
    { name: 'Vail / Summit County', sub: 'Colorado · Breckenridge / Keystone / Copper', popular: false, aliases: ['vail', 'summit county', 'breckenridge', 'breck', 'keystone', 'copper', 'a-basin'] },
    { name: 'Niseko / 二世古', sub: 'Hokkaido, Japan · 北海道', popular: false, aliases: ['niseko', '二世古', 'hokkaido', '北海道'] },
    { name: 'Aspen / Snowmass', sub: 'Colorado', popular: false, aliases: ['aspen', 'snowmass'] },
    { name: 'Steamboat', sub: 'Colorado', popular: false, aliases: ['steamboat'] },
    { name: 'Telluride', sub: 'Colorado', popular: false, aliases: ['telluride'] },
    { name: 'Jackson Hole', sub: 'Wyoming · Teton Village', popular: false, aliases: ['jackson hole', 'jackson', 'teton'] },
    { name: 'Big Sky', sub: 'Montana', popular: false, aliases: ['big sky'] },
    { name: 'Banff / Lake Louise', sub: 'Alberta, Canada', popular: false, aliases: ['banff', 'lake louise', 'sunshine village'] },
    { name: 'Vermont / Stowe & Killington', sub: 'US East', popular: false, aliases: ['vermont', 'stowe', 'killington', 'sugarbush', 'jay peak'] },
    { name: 'Hakuba / 白马', sub: 'Nagano, Japan', popular: false, aliases: ['hakuba', '白马', 'nagano'] },
    { name: 'Changbaishan / 长白山', sub: 'Jilin, China', popular: false, aliases: ['changbaishan', '长白山'] },
    { name: 'Chongli / 崇礼', sub: 'Hebei, China · 万龙 / 云顶 / 太舞', popular: false, aliases: ['chongli', '崇礼', '万龙', '云顶', '太舞'] }
  ]
};

const DEMO_SEEDS = [
  {
    sport: 'climbing',
    role: 'host',
    title: 'Buttermilks 3BR Cabin — 2 Extra Beds / Bishop 3卧木屋空2位',
    crag: 'Bishop',
    start_date: '2026-12-18',
    end_date: '2026-12-27',
    spots: 2,
    price_per_night: 68,
    room_type: 'private_room',
    tags: ['crashpads_ok', 'carpool', 'kitchen', 'wifi'],
    notes: '15 min drive to Buttermilks, big garage for pads, AWD SUV with 2 extra seats for morning sessions. 离 Buttermilks 15分钟车程，车库大随便放垫子，可以拼车去岩场。',
    contact: 'IG: @alex_boulders | WeChat: alex_bishop26',
    display_name: 'Alex & Maya',
    passcode: 'bishop-host'
  },
  {
    sport: 'climbing',
    role: 'host',
    title: 'Downtown Bishop Cozy House — 1 Room Open',
    crag: 'Bishop',
    start_date: '2026-12-20',
    end_date: '2026-12-26',
    spots: 1,
    price_per_night: 85,
    room_type: 'private_room',
    tags: ['quiet', 'kitchen', 'wifi', 'pet_friendly'],
    notes: 'Walkable to Schat’s Bakery & Mountain Rambler. Friendly golden retriever in the house. Early risers (~7:30am).',
    contact: 'WhatsApp / Text: (415) 555-0194',
    display_name: 'Sam K.',
    passcode: 'sam-bishop'
  },
  {
    sport: 'climbing',
    role: 'seeker',
    title: 'Solo Boulderer Looking for Bishop Stay / 单人求拼 Bishop 房',
    crag: 'Bishop',
    start_date: '2026-12-19',
    end_date: '2026-12-25',
    spots: 1,
    price_per_night: 75,
    room_type: 'flexible',
    tags: ['crashpads_ok', 'carpool', 'kitchen'],
    notes: 'Bringing 2 crash pads, mostly projecting V4–V7 at Happy/Sad & Buttermilks. Clean, quiet, happy to split groceries & cook! 自带2块垫子，作息规律爱做饭。',
    contact: 'WeChat: xiaolin_climb / Email: lin.climb@example.com',
    display_name: 'Lin (小林)',
    passcode: 'bishop-seeker'
  },
  {
    sport: 'climbing',
    role: 'seeker',
    title: '2 Climbers Need Beds for Christmas Week in Bishop',
    crag: 'Bishop',
    start_date: '2026-12-21',
    end_date: '2026-12-27',
    spots: 2,
    price_per_night: 70,
    room_type: 'private_room',
    tags: ['crashpads_ok', 'wifi', 'kitchen'],
    notes: 'Couple flying in from Seattle, renting a car in Reno. Looking for a private room or 2 beds for Christmas week.',
    contact: 'IG: @jules.sends or text 206-555-0148',
    display_name: 'Jules & Theo',
    passcode: 'jules-bishop'
  },
  {
    sport: 'climbing',
    role: 'host',
    title: 'Summerlin House 10m to Red Rock Loop — 2 Spots',
    crag: 'Red Rocks',
    start_date: '2026-12-12',
    end_date: '2026-12-20',
    spots: 2,
    price_per_night: 60,
    room_type: 'shared_room',
    tags: ['carpool', 'kitchen', 'wifi', 'quiet'],
    notes: 'Doing multipitch trad & sport in Calico Basin. Bunk room with 2 comfy twin beds, full kitchen + gear drying rack.',
    contact: 'Email: redrock.crew@example.com | IG: @desert_trad',
    display_name: 'Devon',
    passcode: 'redrock-host'
  },
  {
    sport: 'climbing',
    role: 'seeker',
    title: 'Looking for Red Rocks Spot (Dec 14–19) / 红岩求拼房',
    crag: 'Red Rocks',
    start_date: '2026-12-14',
    end_date: '2026-12-19',
    spots: 1,
    price_per_night: 65,
    room_type: 'flexible',
    tags: ['carpool', 'wifi', 'quiet'],
    notes: 'Leading 5.10–5.11 sport & learning trad. Remote working mornings Dec 14-15 so good Wi-Fi is a big plus!',
    contact: 'WeChat: kevin_rr26 / SMS: 650-555-0172',
    display_name: 'Kevin C.',
    passcode: 'redrock-seeker'
  },
  {
    sport: 'ski',
    role: 'host',
    title: 'Truckee 4BR Cabin near Palisades & Northstar — 2 Spots / 太浩湖木屋空2位',
    crag: 'Tahoe / 太浩湖',
    start_date: '2026-12-18',
    end_date: '2026-12-23',
    spots: 2,
    price_per_night: 88,
    room_type: 'private_room',
    tags: ['awd_chains', 'ski_storage', 'hot_tub', 'carpool', 'kitchen', 'ikon_epic'],
    notes: '15 min to Palisades Tahoe, heated garage for skis/boards + boot dryer + outdoor hot tub! AWD carpool from Bay Area Fri evening. 离 Palisades 15分钟，带室外泡池和雪具烘干架。',
    contact: 'WeChat: tahoe_pow26 | IG: @sierrapow_crew',
    display_name: 'Chris & Zoe',
    passcode: 'tahoe-host'
  },
  {
    sport: 'ski',
    role: 'seeker',
    title: 'Solo Snowboarder Heading to Palisades Tahoe / 单板求拼太浩湖木屋',
    crag: 'Tahoe / 太浩湖',
    start_date: '2026-12-19',
    end_date: '2026-12-22',
    spots: 1,
    price_per_night: 95,
    room_type: 'flexible',
    tags: ['carpool', 'ski_storage', 'hot_tub', 'ikon_epic'],
    notes: 'Ikon Pass holder riding blues/blacks. Driving from SF or happy to split gas & carpool! Tidy and down for hot pot after riding. Ikon 雪票，滑蓝黑道，爱做火锅！',
    contact: 'WeChat: yuki_board / SMS: 415-555-0162',
    display_name: 'Yuki (小雪)',
    passcode: 'tahoe-seeker'
  },
  {
    sport: 'ski',
    role: 'host',
    title: 'Mammoth Lakes Condo 5m to Canyon Lodge — 2 Open Spots',
    crag: 'Mammoth',
    start_date: '2026-12-26',
    end_date: '2026-12-31',
    spots: 2,
    price_per_night: 98,
    room_type: 'shared_room',
    tags: ['ski_storage', 'hot_tub', 'kitchen', 'wifi', 'ikon_epic'],
    notes: 'Walkable to Village Gondola & red line shuttle. Loft has 2 twin beds + shared bath, complex has heated pool & Jacuzzi.',
    contact: 'WhatsApp / Text: 310-555-0199 | IG: @mammoth_turns',
    display_name: 'Hannah',
    passcode: 'mammoth-host'
  },
  {
    sport: 'ski',
    role: 'seeker',
    title: 'Mammoth New Year Ski Trip — Need 1 Spot / 猛犸山跨年求拼房',
    crag: 'Mammoth',
    start_date: '2026-12-27',
    end_date: '2026-12-30',
    spots: 1,
    price_per_night: 105,
    room_type: 'flexible',
    tags: ['ski_storage', 'hot_tub', 'ikon_epic'],
    notes: 'Ikon skier chasing first chair! Looking for 1 bed near Canyon or Village, happy to split groceries & rides.',
    contact: 'WeChat: leo_mammoth26 / Email: leo.ski@example.com',
    display_name: 'Leo',
    passcode: 'mammoth-seeker'
  }
];

let initPromise = null;

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

function randomHex(bytes = 6) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function sha256Hex(str) {
  const data = new TextEncoder().encode(str);
  const hashBuf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuf), (b) => b.toString(16).padStart(2, '0')).join('');
}

async function hashPasscode(passcode) {
  const salt = randomHex(8);
  const digest = await sha256Hex(`${salt}:${passcode}`);
  return `${salt}:${digest}`;
}

async function verifyPasscode(passcode, storedHash) {
  if (!passcode || !storedHash) return false;
  const idx = storedHash.indexOf(':');
  if (idx < 0) return false;
  const salt = storedHash.slice(0, idx);
  const expected = storedHash.slice(idx + 1);
  const actual = await sha256Hex(`${salt}:${passcode}`);
  return actual === expected;
}

function normalizeLocation(loc) {
  return String(loc || '').trim().toLowerCase().replace(/[-_]+/g, ' ').replace(/\s+/g, ' ');
}

function canonicalLocationName(sport, loc) {
  const norm = normalizeLocation(loc);
  if (!norm) return null;
  const entries = LOCATION_CATALOG[sport] || [];
  const parts = [norm, ...norm.split('/').map((s) => s.trim()).filter(Boolean)];

  for (const entry of entries) {
    const entryNorm = normalizeLocation(entry.name);
    const aliases = (entry.aliases || []).map((a) => normalizeLocation(a));
    const candidates = new Set([entryNorm, ...entryNorm.split('/').map((s) => s.trim()), ...aliases]);
    if (parts.some((p) => candidates.has(p))) {
      return entry.name;
    }
  }
  return null;
}

function locationsMatch(locA, locB, sport) {
  const a = normalizeLocation(locA);
  const b = normalizeLocation(locB);
  if (!a || !b) return false;

  if (sport) {
    const ca = canonicalLocationName(sport, locA);
    const cb = canonicalLocationName(sport, locB);
    if (ca && cb) return ca === cb;
  }

  if (a === b || a.includes(b) || b.includes(a)) return true;

  const partsA = a.split('/').map((s) => s.trim()).filter(Boolean);
  const partsB = b.split('/').map((s) => s.trim()).filter(Boolean);
  return partsA.some((pa) => partsB.some((pb) => pa === pb || pa.includes(pb) || pb.includes(pa)));
}

function parseIsoDay(str) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(str || ''))) return null;
  const ms = Date.parse(`${str}T00:00:00Z`);
  if (Number.isNaN(ms)) return null;
  return Math.floor(ms / 86400000);
}

function dayToIso(dayNum) {
  return new Date(dayNum * 86400000).toISOString().slice(0, 10);
}

function computeNights(startStr, endStr) {
  const s = parseIsoDay(startStr);
  const e = parseIsoDay(endStr);
  if (s === null || e === null) return 0;
  return Math.max(0, e - s);
}

function formatListing(row) {
  let tags = [];
  try {
    tags = JSON.parse(row.tags || '[]');
  } catch {
    tags = [];
  }
  return {
    id: row.id,
    sport: row.sport || 'climbing',
    role: row.role,
    title: row.title,
    crag: row.crag,
    start_date: row.start_date,
    end_date: row.end_date,
    nights: computeNights(row.start_date, row.end_date),
    spots: Number(row.spots),
    price_per_night: row.price_per_night === null || row.price_per_night === undefined ? null : Number(row.price_per_night),
    room_type: row.room_type,
    tags,
    notes: row.notes || '',
    contact: row.contact,
    display_name: row.display_name,
    status: row.status,
    created_at: row.created_at,
    updated_at: row.updated_at
  };
}

function validatePayload(data, partial = false) {
  const errors = [];

  if (data.sport !== undefined && data.sport !== null) {
    if (!VALID_SPORTS.includes(data.sport)) errors.push('Invalid sport (must be climbing or ski).');
  }
  if (!partial || data.role !== undefined) {
    if (!VALID_ROLES.includes(data.role)) errors.push('Invalid role (must be host or seeker).');
  }
  if (!partial || data.title !== undefined) {
    const title = String(data.title || '').trim();
    if (!title || title.length > 100) errors.push('Title is required (max 100 chars).');
  }
  if (!partial || data.crag !== undefined) {
    const crag = String(data.crag || '').trim();
    if (!crag || crag.length > 80) errors.push('Destination / area is required.');
  }
  if (!partial || data.start_date !== undefined || data.end_date !== undefined) {
    const sd = parseIsoDay(data.start_date);
    const ed = parseIsoDay(data.end_date);
    if (sd === null || ed === null) {
      errors.push('Valid start_date and end_date (YYYY-MM-DD) are required.');
    } else if (ed <= sd) {
      errors.push('End date must be after start date.');
    }
  }
  if (!partial || data.spots !== undefined) {
    const spots = Number(data.spots);
    if (!Number.isInteger(spots) || spots < 1 || spots > 20) {
      errors.push('Spots must be an integer between 1 and 20.');
    }
  }
  if (data.price_per_night !== undefined && data.price_per_night !== null && String(data.price_per_night).trim() !== '') {
    const price = Number(data.price_per_night);
    if (!Number.isInteger(price) || price < 0 || price > 5000) {
      errors.push('Price per night must be a number between 0 and 5000.');
    }
  }
  if (data.room_type !== undefined && data.room_type !== null) {
    if (!VALID_ROOM_TYPES.includes(data.room_type)) errors.push('Invalid room_type.');
  }
  if (data.status !== undefined && data.status !== null) {
    if (!VALID_STATUSES.includes(data.status)) errors.push('Invalid status.');
  }
  if (!partial || data.contact !== undefined) {
    const contact = String(data.contact || '').trim();
    if (!contact || contact.length > 200) errors.push('Contact info is required (max 200 chars).');
  }
  if (!partial || data.display_name !== undefined) {
    const name = String(data.display_name || '').trim();
    if (!name || name.length > 50) errors.push('Your name / nickname is required (max 50 chars).');
  }
  if (!partial) {
    const passcode = String(data.passcode || '').trim();
    if (passcode.length < 3 || passcode.length > 40) {
      errors.push('Passcode must be at least 3 characters.');
    }
  }

  return errors;
}

function evaluateMatch(host, seeker) {
  if (host.sport !== seeker.sport) return null;
  if (host.status !== 'open' || seeker.status !== 'open') return null;
  if (!locationsMatch(host.crag, seeker.crag, host.sport)) return null;
  if (host.spots < seeker.spots) return null;

  const hStart = parseIsoDay(host.start_date);
  const hEnd = parseIsoDay(host.end_date);
  const sStart = parseIsoDay(seeker.start_date);
  const sEnd = parseIsoDay(seeker.end_date);
  if (hStart === null || hEnd === null || sStart === null || sEnd === null) return null;

  const overlapStart = Math.max(hStart, sStart);
  const overlapEnd = Math.min(hEnd, sEnd);
  const overlapNights = overlapEnd - overlapStart;
  if (overlapNights < 1) return null;

  const seekerNights = Math.max(1, sEnd - sStart);
  const hostNights = Math.max(1, hEnd - hStart);
  const coverage = overlapNights / seekerNights;
  const fullDateMatch = overlapNights >= seekerNights;

  const dateScore = Math.round(coverage * 45);
  const spotsScore = host.spots === seeker.spots ? 25 : 22;

  let budgetStatus = 'flexible';
  let budgetScore = 10;
  if (host.price_per_night !== null && seeker.price_per_night !== null) {
    if (host.price_per_night <= seeker.price_per_night) {
      budgetStatus = 'within';
      budgetScore = 15;
    } else if (host.price_per_night <= Math.ceil(seeker.price_per_night * 1.2)) {
      budgetStatus = 'close';
      budgetScore = 8;
    } else {
      budgetStatus = 'over';
      budgetScore = 2;
    }
  }

  const roomMatch =
    host.room_type === 'flexible' ||
    seeker.room_type === 'flexible' ||
    host.room_type === seeker.room_type;
  const roomScore = roomMatch ? 8 : 3;

  const hostTags = new Set(host.tags || []);
  const sharedTags = (seeker.tags || []).filter((t) => hostTags.has(t));
  const tagScore = Math.min(sharedTags.length * 3, 7);

  const score = Math.max(1, Math.min(100, dateScore + spotsScore + budgetScore + roomScore + tagScore));

  return {
    match_id: `${host.id}_${seeker.id}`,
    sport: host.sport,
    score,
    crag: host.crag,
    overlap_start: dayToIso(overlapStart),
    overlap_end: dayToIso(overlapEnd),
    overlap_nights: overlapNights,
    seeker_nights: seekerNights,
    host_nights: hostNights,
    full_date_match: fullDateMatch,
    budget_status: budgetStatus,
    room_match: roomMatch,
    shared_tags: sharedTags,
    host,
    seeker
  };
}

async function insertListingRow(db, data) {
  const id = randomHex(6);
  const now = new Date().toISOString();
  const sport = VALID_SPORTS.includes(data.sport) ? data.sport : 'climbing';
  const tags = Array.isArray(data.tags)
    ? [...new Set(data.tags.map(String).filter((t) => VALID_TAGS.includes(t)))]
    : [];
  const roomType = VALID_ROOM_TYPES.includes(data.room_type) ? data.room_type : 'flexible';
  const crag = String(data.crag).trim();
  const price =
    data.price_per_night === null || data.price_per_night === undefined || String(data.price_per_night).trim() === ''
      ? null
      : Number(data.price_per_night);
  const passcodeHash = await hashPasscode(String(data.passcode).trim());

  await db
    .prepare(
      `INSERT INTO listings (
        id, sport, role, title, crag, crag_normalized, start_date, end_date, spots,
        price_per_night, room_type, tags, notes, contact, display_name,
        passcode_hash, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, ?)`
    )
    .bind(
      id,
      sport,
      data.role,
      String(data.title).trim(),
      crag,
      normalizeLocation(crag),
      String(data.start_date).trim(),
      String(data.end_date).trim(),
      Number(data.spots),
      price,
      roomType,
      JSON.stringify(tags),
      String(data.notes || '').trim().slice(0, 1000),
      String(data.contact).trim(),
      String(data.display_name).trim(),
      passcodeHash,
      now,
      now
    )
    .run();

  const row = await db.prepare('SELECT * FROM listings WHERE id = ?').bind(id).first();
  return formatListing(row);
}

async function ensureInitialized(db) {
  if (!initPromise) {
    initPromise = (async () => {
      await db
        .prepare(
          `CREATE TABLE IF NOT EXISTS listings (
            id TEXT PRIMARY KEY,
            sport TEXT NOT NULL DEFAULT 'climbing',
            role TEXT NOT NULL,
            title TEXT NOT NULL,
            crag TEXT NOT NULL,
            crag_normalized TEXT NOT NULL,
            start_date TEXT NOT NULL,
            end_date TEXT NOT NULL,
            spots INTEGER NOT NULL,
            price_per_night INTEGER,
            room_type TEXT NOT NULL DEFAULT 'flexible',
            tags TEXT NOT NULL DEFAULT '[]',
            notes TEXT NOT NULL DEFAULT '',
            contact TEXT NOT NULL,
            display_name TEXT NOT NULL,
            passcode_hash TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'open',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
          )`
        )
        .run();

      await db.prepare('CREATE INDEX IF NOT EXISTS idx_listings_sport_status ON listings(sport, status)').run();

      const countRow = await db.prepare('SELECT COUNT(*) AS c FROM listings').first();
      if (!countRow || Number(countRow.c) === 0) {
        for (const seed of DEMO_SEEDS) {
          await insertListingRow(db, seed);
        }
      }
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

async function computeMatches(db, { sport = null, listingId = null } = {}) {
  let sql = "SELECT * FROM listings WHERE status = 'open'";
  const binds = [];
  if (sport && VALID_SPORTS.includes(sport)) {
    sql += ' AND sport = ?';
    binds.push(sport);
  }
  sql += ' ORDER BY start_date ASC, created_at DESC';

  const res = binds.length ? await db.prepare(sql).bind(...binds).all() : await db.prepare(sql).all();
  const open = (res.results || []).map(formatListing);

  let hosts = open.filter((l) => l.role === 'host');
  let seekers = open.filter((l) => l.role === 'seeker');

  if (listingId) {
    const target = open.find((l) => l.id === listingId);
    if (!target) return [];
    hosts = hosts.filter((h) => h.sport === target.sport);
    seekers = seekers.filter((s) => s.sport === target.sport);
    if (target.role === 'host') hosts = [target];
    else seekers = [target];
  }

  const matches = [];
  for (const host of hosts) {
    for (const seeker of seekers) {
      const m = evaluateMatch(host, seeker);
      if (m) matches.push(m);
    }
  }

  matches.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.overlap_nights !== a.overlap_nights) return b.overlap_nights - a.overlap_nights;
    return a.overlap_start.localeCompare(b.overlap_start);
  });
  return matches;
}

async function handleApi(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/api/, '') || '/';
  const method = request.method;

  if (method === 'GET' && path === '/health') {
    return jsonResponse({ ok: true, time: new Date().toISOString() });
  }

  if (!env.DB) {
    return jsonResponse({ error: 'Database binding (DB) is not configured yet.' }, 500);
  }

  await ensureInitialized(env.DB);

  if (method === 'GET' && path === '/locations') {
    const catalog = {
      climbing: LOCATION_CATALOG.climbing.map((x) => ({ ...x })),
      ski: LOCATION_CATALOG.ski.map((x) => ({ ...x }))
    };
    const res = await env.DB.prepare("SELECT DISTINCT sport, crag FROM listings WHERE status = 'open'").all();
    for (const row of res.results || []) {
      const sp = row.sport || 'climbing';
      if (!catalog[sp]) continue;
      const name = String(row.crag || '').trim();
      if (!name || canonicalLocationName(sp, name)) continue;
      const already = catalog[sp].some((e) => normalizeLocation(e.name) === normalizeLocation(name));
      if (!already) {
        catalog[sp].push({
          name,
          sub: 'Community area · 已有发布',
          popular: false,
          aliases: [normalizeLocation(name)]
        });
      }
    }
    return jsonResponse({ locations: catalog });
  }

  if (method === 'GET' && path === '/stats') {
    const res = await env.DB.prepare("SELECT sport, role, COUNT(*) AS c FROM listings WHERE status = 'open' GROUP BY sport, role").all();
    const stats = {
      climbing: { open_hosts: 0, open_seekers: 0 },
      ski: { open_hosts: 0, open_seekers: 0 }
    };
    for (const row of res.results || []) {
      const sp = row.sport || 'climbing';
      if (!stats[sp]) continue;
      if (row.role === 'host') stats[sp].open_hosts = Number(row.c);
      if (row.role === 'seeker') stats[sp].open_seekers = Number(row.c);
    }
    return jsonResponse(stats);
  }

  if (method === 'POST' && path === '/lookup') {
    const data = await request.json().catch(() => null);
    const code = String(data?.passcode || '').trim();
    if (!code) return jsonResponse({ error: 'Please enter your passcode.' }, 400);

    const res = await env.DB.prepare('SELECT * FROM listings ORDER BY created_at DESC').all();
    const matched = [];
    for (const row of res.results || []) {
      if (await verifyPasscode(code, row.passcode_hash)) {
        const listing = formatListing(row);
        const matches = await computeMatches(env.DB, { sport: listing.sport, listingId: listing.id });
        listing.match_count = matches.length;
        matched.push({ listing, matches });
      }
    }

    if (!matched.length) {
      return jsonResponse({ error: 'No entry found for that passcode.' }, 404);
    }
    return jsonResponse({ entries: matched });
  }

  if (method === 'POST' && path === '/listings') {
    const data = await request.json().catch(() => null);
    if (!data) return jsonResponse({ error: 'Invalid JSON body.' }, 400);

    const sport = VALID_SPORTS.includes(data.sport) ? data.sport : 'climbing';
    const payload = { ...data, sport };
    const errors = validatePayload(payload, false);
    if (errors.length) {
      return jsonResponse({ errors, error: errors[0] }, 400);
    }

    const listing = await insertListingRow(env.DB, payload);
    const matches = await computeMatches(env.DB, { sport: listing.sport, listingId: listing.id });
    listing.match_count = matches.length;
    return jsonResponse({ listing, matches }, 201);
  }

  const idMatch = path.match(/^\/listings\/([a-f0-9]+)$/);
  if (idMatch) {
    const id = idMatch[1];
    const existingRow = await env.DB.prepare('SELECT * FROM listings WHERE id = ?').bind(id).first();
    if (!existingRow) return jsonResponse({ error: 'Listing not found.' }, 404);

    if (method === 'PUT' || method === 'PATCH') {
      const data = await request.json().catch(() => null);
      if (!data) return jsonResponse({ error: 'Invalid JSON body.' }, 400);

      const ok = await verifyPasscode(String(data.passcode || '').trim(), existingRow.passcode_hash);
      if (!ok) return jsonResponse({ error: 'Incorrect passcode.' }, 403);

      const existing = formatListing(existingRow);
      const merged = {
        sport: existing.sport,
        role: existing.role,
        title: data.title !== undefined ? data.title : existing.title,
        crag: data.crag !== undefined ? data.crag : existing.crag,
        start_date: data.start_date !== undefined ? data.start_date : existing.start_date,
        end_date: data.end_date !== undefined ? data.end_date : existing.end_date,
        spots: data.spots !== undefined ? data.spots : existing.spots,
        price_per_night: data.price_per_night !== undefined ? data.price_per_night : existing.price_per_night,
        room_type: data.room_type !== undefined ? data.room_type : existing.room_type,
        tags: data.tags !== undefined ? data.tags : existing.tags,
        notes: data.notes !== undefined ? data.notes : existing.notes,
        contact: data.contact !== undefined ? data.contact : existing.contact,
        display_name: data.display_name !== undefined ? data.display_name : existing.display_name,
        status: data.status !== undefined ? data.status : existing.status
      };

      const errors = validatePayload(merged, true);
      if (errors.length) return jsonResponse({ errors, error: errors[0] }, 400);

      const tags = Array.isArray(merged.tags)
        ? [...new Set(merged.tags.map(String).filter((t) => VALID_TAGS.includes(t)))]
        : [];
      const crag = String(merged.crag).trim();
      const price =
        merged.price_per_night === null || merged.price_per_night === undefined || String(merged.price_per_night).trim() === ''
          ? null
          : Number(merged.price_per_night);
      const now = new Date().toISOString();

      await env.DB
        .prepare(
          `UPDATE listings SET
            title = ?, crag = ?, crag_normalized = ?, start_date = ?, end_date = ?,
            spots = ?, price_per_night = ?, room_type = ?, tags = ?, notes = ?,
            contact = ?, display_name = ?, status = ?, updated_at = ?
           WHERE id = ?`
        )
        .bind(
          String(merged.title).trim(),
          crag,
          normalizeLocation(crag),
          String(merged.start_date).trim(),
          String(merged.end_date).trim(),
          Number(merged.spots),
          price,
          merged.room_type,
          JSON.stringify(tags),
          String(merged.notes || '').trim().slice(0, 1000),
          String(merged.contact).trim(),
          String(merged.display_name).trim(),
          merged.status,
          now,
          id
        )
        .run();

      const updatedRow = await env.DB.prepare('SELECT * FROM listings WHERE id = ?').bind(id).first();
      const updated = formatListing(updatedRow);
      const matches = await computeMatches(env.DB, { sport: updated.sport, listingId: id });
      updated.match_count = matches.length;
      return jsonResponse({ listing: updated, matches });
    }

    if (method === 'DELETE') {
      const data = await request.json().catch(() => ({}));
      const passcode = String(data?.passcode || url.searchParams.get('passcode') || '').trim();
      const ok = await verifyPasscode(passcode, existingRow.passcode_hash);
      if (!ok) return jsonResponse({ error: 'Incorrect passcode.' }, 403);

      await env.DB.prepare('DELETE FROM listings WHERE id = ?').bind(id).run();
      return jsonResponse({ deleted: true, id });
    }
  }

  return jsonResponse({ error: 'API endpoint not found.' }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      try {
        return await handleApi(request, env);
      } catch (err) {
        console.error('[API Error]', err);
        return jsonResponse({ error: 'Internal server error.' }, 500);
      }
    }
    return env.ASSETS.fetch(request);
  }
};
