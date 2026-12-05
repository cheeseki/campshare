#!/usr/bin/env ruby
# frozen_string_literal: true

require 'webrick'
require 'json'
require 'open3'
require 'date'
require 'time'
require 'digest'
require 'securerandom'
require 'fileutils'
require 'socket'

ROOT_DIR = File.expand_path(__dir__)
PUBLIC_DIR = File.join(ROOT_DIR, 'public')
DATA_DIR = File.join(ROOT_DIR, 'data')
DB_PATH = File.join(DATA_DIR, 'cragstay.db')
PORT = (ENV['PORT'] || 3000).to_i
HOST = ENV['HOST'] || '0.0.0.0'

FileUtils.mkdir_p(DATA_DIR)

class Database
  VALID_SPORTS = %w[climbing ski].freeze
  VALID_ROLES = %w[host seeker].freeze
  VALID_ROOM_TYPES = %w[private_room shared_room flexible].freeze
  VALID_STATUSES = %w[open filled].freeze
  VALID_TAGS = %w[
    crashpads_ok
    carpool
    pet_friendly
    quiet
    kitchen
    wifi
    awd_chains
    ski_storage
    hot_tub
    ikon_epic
  ].freeze

  LOCATION_CATALOG = {
    'climbing' => [
      { 'name' => 'Bishop', 'sub' => 'California · Buttermilks / Happy Boulders', 'popular' => true, 'aliases' => %w[bishop buttermilks happy\ boulders sad\ boulders owens\ river\ gorge org] },
      { 'name' => 'Red Rocks', 'sub' => 'Nevada · Las Vegas / 红岩', 'popular' => true, 'aliases' => %w[red\ rock red\ rocks red\ rock\ canyon calico 红岩] },
      { 'name' => 'Red River Gorge', 'sub' => 'Kentucky · RRG', 'popular' => true, 'aliases' => %w[red\ river\ gorge rrg red\ river slade] },
      { 'name' => 'Joshua Tree', 'sub' => 'California · J-Tree / 约书亚树', 'popular' => true, 'aliases' => %w[joshua\ tree jtree j-tree 约书亚树] },
      { 'name' => 'New River Gorge', 'sub' => 'West Virginia · NRG', 'popular' => false, 'aliases' => %w[new\ river\ gorge nrg new\ river fayetteville summersville] },
      { 'name' => 'Yosemite', 'sub' => 'California · Valley / Tuolumne / 优胜美地', 'popular' => false, 'aliases' => %w[yosemite yosemite\ valley tuolumne 优胜美地] },
      { 'name' => 'Hueco Tanks', 'sub' => 'Texas · El Paso', 'popular' => false, 'aliases' => %w[hueco hueco\ tanks] },
      { 'name' => "Joe's Valley", 'sub' => 'Utah · Orangeville', 'popular' => false, 'aliases' => %w[joes\ valley joe's\ valley joes] },
      { 'name' => 'Smith Rock', 'sub' => 'Oregon · Terrebonne', 'popular' => false, 'aliases' => %w[smith\ rock smith] },
      { 'name' => 'Indian Creek', 'sub' => 'Utah · Moab', 'popular' => false, 'aliases' => %w[indian\ creek moab] },
      { 'name' => 'Rifle', 'sub' => 'Colorado · Rifle Mountain Park', 'popular' => false, 'aliases' => %w[rifle rifle\ mountain\ park] },
      { 'name' => 'RMNP / Chaos Canyon', 'sub' => 'Colorado · Estes Park', 'popular' => false, 'aliases' => %w[rmnp rocky\ mountain chaos\ canyon estes\ park] },
      { 'name' => 'Rumney', 'sub' => 'New Hampshire', 'popular' => false, 'aliases' => %w[rumney] },
      { 'name' => 'The Gunks', 'sub' => 'New York · New Paltz', 'popular' => false, 'aliases' => %w[gunks the\ gunks shawangunks new\ paltz] },
      { 'name' => 'Chattanooga', 'sub' => 'Tennessee · Stone Fort / Rocktown / HP40', 'popular' => false, 'aliases' => %w[chattanooga stone\ fort lrc little\ rock\ city rocktown hp40] },
      { 'name' => 'Squamish', 'sub' => 'BC, Canada', 'popular' => false, 'aliases' => %w[squamish] },
      { 'name' => 'El Potrero Chico', 'sub' => 'Mexico · EPC', 'popular' => false, 'aliases' => %w[el\ potrero\ chico potrero\ chico epc] },
      { 'name' => 'Fontainebleau', 'sub' => 'France · Bleau / 枫丹白露', 'popular' => false, 'aliases' => %w[fontainebleau font bleau 枫丹白露] },
      { 'name' => 'Kalymnos', 'sub' => 'Greece', 'popular' => false, 'aliases' => %w[kalymnos] },
      { 'name' => 'Yangshuo / 阳朔', 'sub' => 'Guangxi, China', 'popular' => false, 'aliases' => %w[yangshuo 阳朔] },
      { 'name' => 'Getu / 格凸', 'sub' => 'Guizhou, China', 'popular' => false, 'aliases' => %w[getu 格凸] },
      { 'name' => 'Liming / 黎明', 'sub' => 'Yunnan, China', 'popular' => false, 'aliases' => %w[liming 黎明] }
    ],
    'ski' => [
      { 'name' => 'Tahoe / 太浩湖', 'sub' => 'CA/NV · Palisades / Northstar / Heavenly', 'popular' => true, 'aliases' => %w[tahoe lake\ tahoe 太浩湖 palisades northstar heavenly kirkwood truckee south\ lake\ tahoe] },
      { 'name' => 'Mammoth', 'sub' => 'California · Mammoth Lakes / 猛犸山', 'popular' => true, 'aliases' => %w[mammoth mammoth\ lakes mammoth\ mountain 猛犸山] },
      { 'name' => 'Park City / SLC', 'sub' => 'Utah · Cottonwoods / Snowbird / Alta', 'popular' => true, 'aliases' => %w[park\ city slc salt\ lake cottonwood snowbird alta brighton solitude deer\ valley 盐湖城] },
      { 'name' => 'Whistler', 'sub' => 'BC, Canada · Blackcomb / 惠斯勒', 'popular' => true, 'aliases' => %w[whistler blackcomb 惠斯勒] },
      { 'name' => 'Vail / Summit County', 'sub' => 'Colorado · Breckenridge / Keystone / Copper', 'popular' => false, 'aliases' => %w[vail summit\ county breckenridge breck keystone copper a-basin] },
      { 'name' => 'Niseko / 二世古', 'sub' => 'Hokkaido, Japan · 北海道', 'popular' => false, 'aliases' => %w[niseko 二世古 hokkaido 北海道] },
      { 'name' => 'Aspen / Snowmass', 'sub' => 'Colorado', 'popular' => false, 'aliases' => %w[aspen snowmass] },
      { 'name' => 'Steamboat', 'sub' => 'Colorado', 'popular' => false, 'aliases' => %w[steamboat] },
      { 'name' => 'Telluride', 'sub' => 'Colorado', 'popular' => false, 'aliases' => %w[telluride] },
      { 'name' => 'Jackson Hole', 'sub' => 'Wyoming · Teton Village', 'popular' => false, 'aliases' => %w[jackson\ hole jackson teton] },
      { 'name' => 'Big Sky', 'sub' => 'Montana', 'popular' => false, 'aliases' => %w[big\ sky] },
      { 'name' => 'Banff / Lake Louise', 'sub' => 'Alberta, Canada', 'popular' => false, 'aliases' => %w[banff lake\ louise sunshine\ village] },
      { 'name' => 'Vermont / Stowe & Killington', 'sub' => 'US East', 'popular' => false, 'aliases' => %w[vermont stowe killington sugarbush jay\ peak] },
      { 'name' => 'Hakuba / 白马', 'sub' => 'Nagano, Japan', 'popular' => false, 'aliases' => %w[hakuba 白马 nagano] },
      { 'name' => 'Changbaishan / 长白山', 'sub' => 'Jilin, China', 'popular' => false, 'aliases' => %w[changbaishan 长白山] },
      { 'name' => 'Chongli / 崇礼', 'sub' => 'Hebei, China · 万龙 / 云顶 / 太舞', 'popular' => false, 'aliases' => %w[chongli 崇礼 万龙 云顶 太舞] }
    ]
  }.freeze

  def initialize(path)
    @path = path
    @mutex = Mutex.new
    init_schema
    seed_if_needed
  end

  def sql_str(value)
    return 'NULL' if value.nil?
    cleaned = value.to_s.delete("\0")
    "'#{cleaned.gsub("'", "''")}'"
  end

  def sql_int(value)
    return 'NULL' if value.nil? || value.to_s.strip.empty?
    Integer(value).to_s
  end

  def exec_sql(sql, json_output: false)
    @mutex.synchronize do
      args = ['sqlite3', '-cmd', '.timeout 5000']
      args << '-json' if json_output
      args << @path
      stdout, stderr, status = Open3.capture3(*args, stdin_data: sql)
      unless status.success?
        raise "SQLite error: #{stderr.strip}"
      end
      if json_output
        stdout.strip.empty? ? [] : JSON.parse(stdout)
      else
        stdout
      end
    end
  end

  def init_schema
    exec_sql(<<~SQL)
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS listings (
        id TEXT PRIMARY KEY,
        sport TEXT NOT NULL DEFAULT 'climbing' CHECK(sport IN ('climbing', 'ski')),
        role TEXT NOT NULL CHECK(role IN ('host', 'seeker')),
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
        status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open', 'filled')),
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_listings_role_status ON listings(role, status);
      CREATE INDEX IF NOT EXISTS idx_listings_crag ON listings(crag_normalized);
    SQL

    # Migrate existing DBs that don't have the sport column yet
    cols = exec_sql('PRAGMA table_info(listings);', json_output: true).map { |c| c['name'] }
    unless cols.include?('sport')
      exec_sql("ALTER TABLE listings ADD COLUMN sport TEXT NOT NULL DEFAULT 'climbing';")
    end
    exec_sql('CREATE INDEX IF NOT EXISTS idx_listings_sport_status ON listings(sport, status);')
  end

  def hash_passcode(passcode)
    salt = SecureRandom.hex(8)
    digest = Digest::SHA256.hexdigest("#{salt}:#{passcode}")
    "#{salt}:#{digest}"
  end

  def verify_passcode(passcode, stored_hash)
    return false if passcode.nil? || stored_hash.nil?
    salt, expected = stored_hash.split(':', 2)
    return false if salt.nil? || expected.nil?
    actual = Digest::SHA256.hexdigest("#{salt}:#{passcode}")
    actual == expected
  end

  def normalize_location(loc)
    loc.to_s.strip.downcase.gsub(/[-_]+/, ' ').gsub(/\s+/, ' ')
  end

  def locations_with_community
    catalog = {
      'climbing' => LOCATION_CATALOG['climbing'].map(&:dup),
      'ski' => LOCATION_CATALOG['ski'].map(&:dup)
    }

    rows = exec_sql("SELECT DISTINCT sport, crag FROM listings WHERE status = 'open';", json_output: true)
    rows.each do |r|
      sp = r['sport'] || 'climbing'
      next unless catalog.key?(sp)
      name = r['crag'].to_s.strip
      next if name.empty?
      next if canonical_location_name(sp, name)

      already = catalog[sp].any? { |e| normalize_location(e['name']) == normalize_location(name) }
      next if already

      catalog[sp] << {
        'name' => name,
        'sub' => 'Community area · 已有发布',
        'popular' => false,
        'aliases' => [normalize_location(name)]
      }
    end
    catalog
  end

  def format_listing(row)
    tags = begin
      JSON.parse(row['tags'].to_s)
    rescue StandardError
      []
    end

    {
      'id' => row['id'],
      'sport' => row['sport'] || 'climbing',
      'role' => row['role'],
      'title' => row['title'],
      'crag' => row['crag'],
      'start_date' => row['start_date'],
      'end_date' => row['end_date'],
      'nights' => compute_nights(row['start_date'], row['end_date']),
      'spots' => row['spots'].to_i,
      'price_per_night' => row['price_per_night'].nil? ? nil : row['price_per_night'].to_i,
      'room_type' => row['room_type'],
      'tags' => tags,
      'notes' => row['notes'],
      'contact' => row['contact'],
      'display_name' => row['display_name'],
      'status' => row['status'],
      'created_at' => row['created_at'],
      'updated_at' => row['updated_at']
    }
  end

  def compute_nights(start_str, end_str)
    (Date.iso8601(end_str) - Date.iso8601(start_str)).to_i
  rescue StandardError
    0
  end

  def list_all(sport: nil, role: nil, crag: nil, status: nil, q: nil)
    clauses = []
    clauses << "sport = #{sql_str(sport)}" if sport && VALID_SPORTS.include?(sport)
    clauses << "role = #{sql_str(role)}" if role && VALID_ROLES.include?(role)
    clauses << "status = #{sql_str(status)}" if status && VALID_STATUSES.include?(status)
    if crag && !crag.strip.empty?
      norm = normalize_location(crag)
      clauses << "crag_normalized LIKE #{sql_str("%#{norm}%")}"
    end
    if q && !q.strip.empty?
      term = "%#{q.strip.downcase}%"
      clauses << "(LOWER(title) LIKE #{sql_str(term)} OR LOWER(notes) LIKE #{sql_str(term)} OR crag_normalized LIKE #{sql_str(term)} OR LOWER(display_name) LIKE #{sql_str(term)})"
    end

    where_sql = clauses.empty? ? '' : "WHERE #{clauses.join(' AND ')}"
    rows = exec_sql(<<~SQL, json_output: true)
      SELECT id, sport, role, title, crag, start_date, end_date, spots, price_per_night,
             room_type, tags, notes, contact, display_name, status, created_at, updated_at
      FROM listings
      #{where_sql}
      ORDER BY CASE WHEN status = 'open' THEN 0 ELSE 1 END, start_date ASC, created_at DESC;
    SQL
    rows.map { |r| format_listing(r) }
  end

  def find_by_id(id, include_secret: false)
    cols = 'id, sport, role, title, crag, start_date, end_date, spots, price_per_night, room_type, tags, notes, contact, display_name, status, created_at, updated_at'
    cols = "#{cols}, passcode_hash" if include_secret
    rows = exec_sql("SELECT #{cols} FROM listings WHERE id = #{sql_str(id)} LIMIT 1;", json_output: true)
    return nil if rows.empty?
    row = rows.first
    result = format_listing(row)
    result['passcode_hash'] = row['passcode_hash'] if include_secret
    result
  end

  def validate_payload(data, partial: false)
    errors = []

    if data.key?('sport') && !data['sport'].nil?
      unless VALID_SPORTS.include?(data['sport'])
        errors << 'Invalid sport (must be climbing or ski).'
      end
    end

    if !partial || data.key?('role')
      unless VALID_ROLES.include?(data['role'])
        errors << 'Invalid role (must be host or seeker).'
      end
    end

    if !partial || data.key?('title')
      title = data['title'].to_s.strip
      errors << 'Title is required (max 100 chars).' if title.empty? || title.length > 100
    end

    if !partial || data.key?('crag')
      crag = data['crag'].to_s.strip
      errors << 'Destination / area is required.' if crag.empty? || crag.length > 80
    end

    if !partial || data.key?('start_date') || data.key?('end_date')
      begin
        sd = Date.iso8601(data['start_date'].to_s)
        ed = Date.iso8601(data['end_date'].to_s)
        errors << 'End date must be after start date.' unless ed > sd
      rescue StandardError
        errors << 'Valid start_date and end_date (YYYY-MM-DD) are required.'
      end
    end

    if !partial || data.key?('spots')
      spots = Integer(data['spots']) rescue nil
      errors << 'Spots must be an integer between 1 and 20.' if spots.nil? || spots < 1 || spots > 20
    end

    if data.key?('price_per_night') && !data['price_per_night'].nil? && !data['price_per_night'].to_s.strip.empty?
      price = Integer(data['price_per_night']) rescue nil
      errors << 'Price per night must be a number between 0 and 5000.' if price.nil? || price < 0 || price > 5000
    end

    if data.key?('room_type') && !data['room_type'].nil?
      errors << 'Invalid room_type.' unless VALID_ROOM_TYPES.include?(data['room_type'])
    end

    if data.key?('status') && !data['status'].nil?
      errors << 'Invalid status.' unless VALID_STATUSES.include?(data['status'])
    end

    if !partial || data.key?('contact')
      contact = data['contact'].to_s.strip
      errors << 'Contact info is required (max 200 chars).' if contact.empty? || contact.length > 200
    end

    if !partial || data.key?('display_name')
      name = data['display_name'].to_s.strip
      errors << 'Your name / nickname is required (max 50 chars).' if name.empty? || name.length > 50
    end

    unless partial
      passcode = data['passcode'].to_s.strip
      errors << 'Passcode must be at least 3 characters.' if passcode.length < 3 || passcode.length > 40
    end

    errors
  end

  def create_listing(data)
    sport = VALID_SPORTS.include?(data['sport']) ? data['sport'] : 'climbing'
    payload = data.merge('sport' => sport)
    errors = validate_payload(payload, partial: false)
    return [nil, errors] unless errors.empty?

    id = SecureRandom.hex(6)
    now = Time.now.utc.iso8601
    tags = Array(payload['tags']).map(&:to_s).select { |t| VALID_TAGS.include?(t) }.uniq
    room_type = VALID_ROOM_TYPES.include?(payload['room_type']) ? payload['room_type'] : 'flexible'
    crag = payload['crag'].to_s.strip
    price = payload['price_per_night'].to_s.strip.empty? ? nil : Integer(payload['price_per_night'])

    exec_sql(<<~SQL)
      INSERT INTO listings (
        id, sport, role, title, crag, crag_normalized, start_date, end_date, spots,
        price_per_night, room_type, tags, notes, contact, display_name,
        passcode_hash, status, created_at, updated_at
      ) VALUES (
        #{sql_str(id)},
        #{sql_str(sport)},
        #{sql_str(payload['role'])},
        #{sql_str(payload['title'].to_s.strip)},
        #{sql_str(crag)},
        #{sql_str(normalize_location(crag))},
        #{sql_str(payload['start_date'].to_s.strip)},
        #{sql_str(payload['end_date'].to_s.strip)},
        #{sql_int(payload['spots'])},
        #{sql_int(price)},
        #{sql_str(room_type)},
        #{sql_str(JSON.generate(tags))},
        #{sql_str(payload['notes'].to_s.strip[0, 1000])},
        #{sql_str(payload['contact'].to_s.strip)},
        #{sql_str(payload['display_name'].to_s.strip)},
        #{sql_str(hash_passcode(payload['passcode'].to_s.strip))},
        'open',
        #{sql_str(now)},
        #{sql_str(now)}
      );
    SQL

    [find_by_id(id), []]
  end

  def update_listing(id, data)
    existing = find_by_id(id, include_secret: true)
    return [:not_found, ['Listing not found.']] unless existing

    unless verify_passcode(data['passcode'].to_s.strip, existing['passcode_hash'])
      return [:unauthorized, ['Incorrect passcode.']]
    end

    merged = {
      'sport' => existing['sport'],
      'role' => existing['role'],
      'title' => data.key?('title') ? data['title'] : existing['title'],
      'crag' => data.key?('crag') ? data['crag'] : existing['crag'],
      'start_date' => data.key?('start_date') ? data['start_date'] : existing['start_date'],
      'end_date' => data.key?('end_date') ? data['end_date'] : existing['end_date'],
      'spots' => data.key?('spots') ? data['spots'] : existing['spots'],
      'price_per_night' => data.key?('price_per_night') ? data['price_per_night'] : existing['price_per_night'],
      'room_type' => data.key?('room_type') ? data['room_type'] : existing['room_type'],
      'tags' => data.key?('tags') ? data['tags'] : existing['tags'],
      'notes' => data.key?('notes') ? data['notes'] : existing['notes'],
      'contact' => data.key?('contact') ? data['contact'] : existing['contact'],
      'display_name' => data.key?('display_name') ? data['display_name'] : existing['display_name'],
      'status' => data.key?('status') ? data['status'] : existing['status']
    }

    errors = validate_payload(merged, partial: true)
    return [:bad_request, errors] unless errors.empty?

    tags = Array(merged['tags']).map(&:to_s).select { |t| VALID_TAGS.include?(t) }.uniq
    crag = merged['crag'].to_s.strip
    price = merged['price_per_night'].to_s.strip.empty? ? nil : Integer(merged['price_per_night'])
    now = Time.now.utc.iso8601

    exec_sql(<<~SQL)
      UPDATE listings SET
        title = #{sql_str(merged['title'].to_s.strip)},
        crag = #{sql_str(crag)},
        crag_normalized = #{sql_str(normalize_location(crag))},
        start_date = #{sql_str(merged['start_date'].to_s.strip)},
        end_date = #{sql_str(merged['end_date'].to_s.strip)},
        spots = #{sql_int(merged['spots'])},
        price_per_night = #{sql_int(price)},
        room_type = #{sql_str(merged['room_type'])},
        tags = #{sql_str(JSON.generate(tags))},
        notes = #{sql_str(merged['notes'].to_s.strip[0, 1000])},
        contact = #{sql_str(merged['contact'].to_s.strip)},
        display_name = #{sql_str(merged['display_name'].to_s.strip)},
        status = #{sql_str(merged['status'])},
        updated_at = #{sql_str(now)}
      WHERE id = #{sql_str(id)};
    SQL

    [:ok, find_by_id(id)]
  end

  def delete_listing(id, passcode)
    existing = find_by_id(id, include_secret: true)
    return [:not_found, ['Listing not found.']] unless existing

    unless verify_passcode(passcode.to_s.strip, existing['passcode_hash'])
      return [:unauthorized, ['Incorrect passcode.']]
    end

    exec_sql("DELETE FROM listings WHERE id = #{sql_str(id)};")
    [:ok, { 'deleted' => true, 'id' => id }]
  end

  def canonical_location_name(sport, loc)
    norm = normalize_location(loc)
    return nil if norm.empty?

    entries = LOCATION_CATALOG[sport] || []
    parts = [norm] + norm.split('/').map(&:strip).reject(&:empty?)

    entries.each do |entry|
      entry_norm = normalize_location(entry['name'])
      aliases = Array(entry['aliases']).map { |a| normalize_location(a) }
      candidates = ([entry_norm] + entry_norm.split('/').map(&:strip) + aliases).uniq

      if parts.any? { |p| candidates.include?(p) }
        return entry['name']
      end
    end
    nil
  end

  def locations_match?(loc_a, loc_b, sport: nil)
    a = normalize_location(loc_a)
    b = normalize_location(loc_b)
    return false if a.empty? || b.empty?

    if sport
      ca = canonical_location_name(sport, loc_a)
      cb = canonical_location_name(sport, loc_b)
      if ca && cb
        return ca == cb
      end
    end

    return true if a == b || a.include?(b) || b.include?(a)

    parts_a = a.split('/').map(&:strip).reject(&:empty?)
    parts_b = b.split('/').map(&:strip).reject(&:empty?)
    parts_a.any? { |pa| parts_b.any? { |pb| pa == pb || pa.include?(pb) || pb.include?(pa) } }
  end

  def evaluate_match(host, seeker)
    return nil unless host['sport'] == seeker['sport']
    return nil unless host['status'] == 'open' && seeker['status'] == 'open'
    return nil unless locations_match?(host['crag'], seeker['crag'], sport: host['sport'])
    return nil unless host['spots'].to_i >= seeker['spots'].to_i

    h_start = Date.iso8601(host['start_date'])
    h_end = Date.iso8601(host['end_date'])
    s_start = Date.iso8601(seeker['start_date'])
    s_end = Date.iso8601(seeker['end_date'])

    overlap_start = [h_start, s_start].max
    overlap_end = [h_end, s_end].min
    overlap_nights = (overlap_end - overlap_start).to_i
    return nil if overlap_nights < 1

    seeker_nights = [(s_end - s_start).to_i, 1].max
    host_nights = [(h_end - h_start).to_i, 1].max
    coverage = overlap_nights.to_f / seeker_nights
    full_date_match = overlap_nights >= seeker_nights

    date_score = (coverage * 45.0).round
    spots_score = host['spots'].to_i == seeker['spots'].to_i ? 25 : 22

    h_price = host['price_per_night']
    s_price = seeker['price_per_night']
    budget_status = 'flexible'
    budget_score = 10
    if !h_price.nil? && !s_price.nil?
      if h_price <= s_price
        budget_status = 'within'
        budget_score = 15
      elsif h_price <= (s_price * 1.2).ceil
        budget_status = 'close'
        budget_score = 8
      else
        budget_status = 'over'
        budget_score = 2
      end
    end

    room_match = (host['room_type'] == 'flexible' || seeker['room_type'] == 'flexible' || host['room_type'] == seeker['room_type'])
    room_score = room_match ? 8 : 3
    shared_tags = (Array(host['tags']) & Array(seeker['tags']))
    tag_score = [shared_tags.length * 3, 7].min

    total_score = [[date_score + spots_score + budget_score + room_score + tag_score, 100].min, 1].max

    {
      'match_id' => "#{host['id']}_#{seeker['id']}",
      'sport' => host['sport'],
      'score' => total_score,
      'crag' => host['crag'],
      'overlap_start' => overlap_start.iso8601,
      'overlap_end' => overlap_end.iso8601,
      'overlap_nights' => overlap_nights,
      'seeker_nights' => seeker_nights,
      'host_nights' => host_nights,
      'full_date_match' => full_date_match,
      'budget_status' => budget_status,
      'room_match' => room_match,
      'shared_tags' => shared_tags,
      'host' => host,
      'seeker' => seeker
    }
  end

  def compute_matches(sport: nil, listing_id: nil, crag: nil)
    open_listings = list_all(sport: sport, status: 'open')
    hosts = open_listings.select { |l| l['role'] == 'host' }
    seekers = open_listings.select { |l| l['role'] == 'seeker' }

    if listing_id && !listing_id.strip.empty?
      target = open_listings.find { |l| l['id'] == listing_id }
      return [] unless target
      hosts = hosts.select { |h| h['sport'] == target['sport'] }
      seekers = seekers.select { |s| s['sport'] == target['sport'] }
      if target['role'] == 'host'
        hosts = [target]
      else
        seekers = [target]
      end
    end

    matches = []
    hosts.each do |host|
      seekers.each do |seeker|
        m = evaluate_match(host, seeker)
        next unless m
        if crag && !crag.strip.empty?
          next unless locations_match?(m['crag'], crag, sport: m['sport'])
        end
        matches << m
      end
    end

    matches.sort_by { |m| [-m['score'], -m['overlap_nights'], m['overlap_start']] }
  end

  def lookup_by_passcode(passcode)
    code = passcode.to_s.strip
    return [] if code.empty?

    rows = exec_sql(<<~SQL, json_output: true)
      SELECT id, sport, role, title, crag, start_date, end_date, spots, price_per_night,
             room_type, tags, notes, contact, display_name, passcode_hash, status, created_at, updated_at
      FROM listings
      ORDER BY created_at DESC;
    SQL

    matched_listings = rows.select { |r| verify_passcode(code, r['passcode_hash']) }
                           .map { |r| format_listing(r) }

    matched_listings.map do |listing|
      matches = compute_matches(sport: listing['sport'], listing_id: listing['id'])
      listing['match_count'] = matches.length
      {
        'listing' => listing,
        'matches' => matches
      }
    end
  end

  def stats_by_sport
    open_all = list_all(status: 'open')
    result = {}
    VALID_SPORTS.each do |sp|
      sub = open_all.select { |l| l['sport'] == sp }
      result[sp] = {
        'open_hosts' => sub.count { |l| l['role'] == 'host' },
        'open_seekers' => sub.count { |l| l['role'] == 'seeker' }
      }
    end
    result
  end

  def seed_if_needed
    climbing_count = exec_sql("SELECT COUNT(*) AS c FROM listings WHERE sport = 'climbing';", json_output: true).first['c'].to_i
    ski_count = exec_sql("SELECT COUNT(*) AS c FROM listings WHERE sport = 'ski';", json_output: true).first['c'].to_i

    if climbing_count == 0
      climbing_seeds = [
        {
          'sport' => 'climbing',
          'role' => 'host',
          'title' => 'Buttermilks 3BR Cabin — 2 Extra Beds / Bishop 3卧木屋空2位',
          'crag' => 'Bishop',
          'start_date' => '2026-12-18',
          'end_date' => '2026-12-27',
          'spots' => 2,
          'price_per_night' => 68,
          'room_type' => 'private_room',
          'tags' => %w[crashpads_ok carpool kitchen wifi],
          'notes' => '15 min drive to Buttermilks, big garage for pads, AWD SUV with 2 extra seats for morning sessions. 离 Buttermilks 15分钟车程，车库大随便放垫子，可以拼车去岩场。',
          'contact' => 'IG: @alex_boulders | WeChat: alex_bishop26',
          'display_name' => 'Alex & Maya',
          'passcode' => 'bishop-host'
        },
        {
          'sport' => 'climbing',
          'role' => 'host',
          'title' => 'Downtown Bishop Cozy House — 1 Room Open',
          'crag' => 'Bishop',
          'start_date' => '2026-12-20',
          'end_date' => '2026-12-26',
          'spots' => 1,
          'price_per_night' => 85,
          'room_type' => 'private_room',
          'tags' => %w[quiet kitchen wifi pet_friendly],
          'notes' => 'Walkable to Schat’s Bakery & Mountain Rambler. Friendly golden retriever in the house. Early risers (~7:30am).',
          'contact' => 'WhatsApp / Text: (415) 555-0194',
          'display_name' => 'Sam K.',
          'passcode' => 'sam-bishop'
        },
        {
          'sport' => 'climbing',
          'role' => 'seeker',
          'title' => 'Solo Boulderer Looking for Bishop Stay / 单人求拼 Bishop 房',
          'crag' => 'Bishop',
          'start_date' => '2026-12-19',
          'end_date' => '2026-12-25',
          'spots' => 1,
          'price_per_night' => 75,
          'room_type' => 'flexible',
          'tags' => %w[crashpads_ok carpool kitchen],
          'notes' => 'Bringing 2 crash pads, mostly projecting V4–V7 at Happy/Sad & Buttermilks. Clean, quiet, happy to split groceries & cook! 自带2块垫子，作息规律爱做饭。',
          'contact' => 'WeChat: xiaolin_climb / Email: lin.climb@example.com',
          'display_name' => 'Lin (小林)',
          'passcode' => 'bishop-seeker'
        },
        {
          'sport' => 'climbing',
          'role' => 'seeker',
          'title' => '2 Climbers Need Beds for Christmas Week in Bishop',
          'crag' => 'Bishop',
          'start_date' => '2026-12-21',
          'end_date' => '2026-12-27',
          'spots' => 2,
          'price_per_night' => 70,
          'room_type' => 'private_room',
          'tags' => %w[crashpads_ok wifi kitchen],
          'notes' => 'Couple flying in from Seattle, renting a car in Reno. Looking for a private room or 2 beds for Christmas week.',
          'contact' => 'IG: @jules.sends or text 206-555-0148',
          'display_name' => 'Jules & Theo',
          'passcode' => 'jules-bishop'
        },
        {
          'sport' => 'climbing',
          'role' => 'host',
          'title' => 'Summerlin House 10m to Red Rock Loop — 2 Spots',
          'crag' => 'Red Rock',
          'start_date' => '2026-12-12',
          'end_date' => '2026-12-20',
          'spots' => 2,
          'price_per_night' => 60,
          'room_type' => 'shared_room',
          'tags' => %w[carpool kitchen wifi quiet],
          'notes' => 'Doing multipitch trad & sport in Calico Basin. Bunk room with 2 comfy twin beds, full kitchen + gear drying rack.',
          'contact' => 'Email: redrock.crew@example.com | IG: @desert_trad',
          'display_name' => 'Devon',
          'passcode' => 'redrock-host'
        },
        {
          'sport' => 'climbing',
          'role' => 'seeker',
          'title' => 'Looking for Red Rock Spot (Dec 14–19) / 红岩求拼房',
          'crag' => 'Red Rock',
          'start_date' => '2026-12-14',
          'end_date' => '2026-12-19',
          'spots' => 1,
          'price_per_night' => 65,
          'room_type' => 'flexible',
          'tags' => %w[carpool wifi quiet],
          'notes' => 'Leading 5.10–5.11 sport & learning trad. Remote working mornings Dec 14-15 so good Wi-Fi is a big plus!',
          'contact' => 'WeChat: kevin_rr26 / SMS: 650-555-0172',
          'display_name' => 'Kevin C.',
          'passcode' => 'redrock-seeker'
        },
        {
          'sport' => 'climbing',
          'role' => 'host',
          'title' => 'Joshua Tree Desert Casita — 1 Extra Queen Room',
          'crag' => 'Joshua Tree',
          'start_date' => '2027-01-02',
          'end_date' => '2027-01-09',
          'spots' => 2,
          'price_per_night' => 75,
          'room_type' => 'private_room',
          'tags' => %w[crashpads_ok pet_friendly kitchen],
          'notes' => '8 min from West Entrance! Stargazing patio + firepit. Great for highball bouldering or trad crew.',
          'contact' => 'IG: @jtree_casita | Text: 310-555-0183',
          'display_name' => 'Nadia',
          'passcode' => 'jtree-host'
        },
        {
          'sport' => 'climbing',
          'role' => 'seeker',
          'title' => 'New Year J-Tree Trip — Need 1 Spot',
          'crag' => 'Joshua Tree',
          'start_date' => '2027-01-03',
          'end_date' => '2027-01-08',
          'spots' => 1,
          'price_per_night' => 80,
          'room_type' => 'flexible',
          'tags' => %w[crashpads_ok kitchen],
          'notes' => 'Driving from LA with a hatchback and 2 pads. Looking for chill climbers to share a house near West Entrance.',
          'contact' => 'Discord: rockhopper#4421 / Phone: 626-555-0129',
          'display_name' => 'Mina',
          'passcode' => 'jtree-seeker'
        }
      ]
      climbing_seeds.each { |s| create_listing(s) }
    end

    if ski_count == 0
      ski_seeds = [
        {
          'sport' => 'ski',
          'role' => 'host',
          'title' => 'Truckee 4BR Cabin near Palisades & Northstar — 2 Spots / 太浩湖木屋空2位',
          'crag' => 'Tahoe / 太浩湖',
          'start_date' => '2026-12-18',
          'end_date' => '2026-12-23',
          'spots' => 2,
          'price_per_night' => 88,
          'room_type' => 'private_room',
          'tags' => %w[awd_chains ski_storage hot_tub carpool kitchen ikon_epic],
          'notes' => '15 min to Palisades Tahoe, heated garage for skis/boards + boot dryer + outdoor hot tub! AWD carpool from Bay Area Fri evening. 离 Palisades 15分钟，带室外泡池和雪具烘干架。',
          'contact' => 'WeChat: tahoe_pow26 | IG: @sierrapow_crew',
          'display_name' => 'Chris & Zoe',
          'passcode' => 'tahoe-host'
        },
        {
          'sport' => 'ski',
          'role' => 'seeker',
          'title' => 'Solo Snowboarder Heading to Palisades Tahoe / 单板求拼太浩湖木屋',
          'crag' => 'Tahoe / 太浩湖',
          'start_date' => '2026-12-19',
          'end_date' => '2026-12-22',
          'spots' => 1,
          'price_per_night' => 95,
          'room_type' => 'flexible',
          'tags' => %w[carpool ski_storage hot_tub ikon_epic],
          'notes' => 'Ikon Pass holder riding blues/blacks. Driving from SF or happy to split gas & carpool! Tidy and down for hot pot after riding. Ikon 雪票，滑蓝黑道，爱做火锅！',
          'contact' => 'WeChat: yuki_board / SMS: 415-555-0162',
          'display_name' => 'Yuki (小雪)',
          'passcode' => 'tahoe-seeker'
        },
        {
          'sport' => 'ski',
          'role' => 'seeker',
          'title' => '2 Skiers Need a Room in North Tahoe (Dec 18–22)',
          'crag' => 'Tahoe / 太浩湖',
          'start_date' => '2026-12-18',
          'end_date' => '2026-12-22',
          'spots' => 2,
          'price_per_night' => 95,
          'room_type' => 'private_room',
          'tags' => %w[awd_chains ski_storage kitchen],
          'notes' => 'Two friends skiing Palisades & Alpine Meadows. We have a Subaru Outback with snow tires and roof box.',
          'contact' => 'IG: @eric.skis | Text: 408-555-0133',
          'display_name' => 'Eric & Ben',
          'passcode' => 'tahoe-pair'
        },
        {
          'sport' => 'ski',
          'role' => 'host',
          'title' => 'Mammoth Lakes Condo 5m to Canyon Lodge — 2 Open Spots',
          'crag' => 'Mammoth',
          'start_date' => '2026-12-26',
          'end_date' => '2026-12-31',
          'spots' => 2,
          'price_per_night' => 98,
          'room_type' => 'shared_room',
          'tags' => %w[ski_storage hot_tub kitchen wifi ikon_epic],
          'notes' => 'Walkable to Village Gondola & red line shuttle. Loft has 2 twin beds + shared bath, complex has heated pool & Jacuzzi.',
          'contact' => 'WhatsApp / Text: 310-555-0199 | IG: @mammoth_turns',
          'display_name' => 'Hannah',
          'passcode' => 'mammoth-host'
        },
        {
          'sport' => 'ski',
          'role' => 'seeker',
          'title' => 'Mammoth New Year Ski Trip — Need 1 Spot / 猛犸山跨年求拼房',
          'crag' => 'Mammoth',
          'start_date' => '2026-12-27',
          'end_date' => '2026-12-30',
          'spots' => 1,
          'price_per_night' => 105,
          'room_type' => 'flexible',
          'tags' => %w[ski_storage hot_tub ikon_epic],
          'notes' => 'Ikon skier chasing first chair! Looking for 1 bed near Canyon or Village, happy to split groceries & rides.',
          'contact' => 'WeChat: leo_mammoth26 / Email: leo.ski@example.com',
          'display_name' => 'Leo',
          'passcode' => 'mammoth-seeker'
        },
        {
          'sport' => 'ski',
          'role' => 'host',
          'title' => 'Cottonwood Heights House (15m to Brighton/Snowbird) — 1 Room',
          'crag' => 'Park City / SLC',
          'start_date' => '2027-01-08',
          'end_date' => '2027-01-13',
          'spots' => 1,
          'price_per_night' => 75,
          'room_type' => 'private_room',
          'tags' => %w[awd_chains ski_storage quiet wifi ikon_epic],
          'notes' => 'Right by Big & Little Cottonwood Canyon mouths! Fast fiber Wi-Fi for remote work + private queen bedroom.',
          'contact' => 'Email: slc.powder@example.com | SMS: 801-555-0141',
          'display_name' => 'Marcus',
          'passcode' => 'slc-host'
        }
      ]
      ski_seeds.each { |s| create_listing(s) }
    end
  end
end

def json_response(res, status, payload)
  res.status = status
  res['Content-Type'] = 'application/json; charset=utf-8'
  res['Cache-Control'] = 'no-store'
  res.body = JSON.generate(payload)
end

def parse_json_body(req)
  return {} if req.body.nil? || req.body.strip.empty?
  JSON.parse(req.body)
rescue JSON::ParserError
  nil
end

def local_lan_ips
  Socket.ip_address_list
        .select { |addr| addr.ipv4? && !addr.ipv4_loopback? && !addr.ipv4_multicast? }
        .map(&:ip_address)
        .uniq
rescue StandardError
  []
end

def build_server(db, host: HOST, port: PORT)
  server = WEBrick::HTTPServer.new(
    BindAddress: host,
    Port: port,
    DocumentRoot: PUBLIC_DIR,
    AccessLog: [],
    Logger: WEBrick::Log.new($stderr, WEBrick::Log::WARN)
  )

  server.mount_proc '/api' do |req, res|
    path = req.path.sub(%r{^/api}, '')
    path = '/' if path.empty?

    begin
      case [req.request_method, path]
      when ['GET', '/health']
        json_response(res, 200, { 'ok' => true, 'time' => Time.now.utc.iso8601 })

      when ['GET', '/locations']
        json_response(res, 200, { 'locations' => db.locations_with_community })

      when ['GET', '/stats']
        json_response(res, 200, db.stats_by_sport)

      when ['POST', '/lookup']
        data = parse_json_body(req)
        if data.nil? || data['passcode'].to_s.strip.empty?
          json_response(res, 400, { 'error' => 'Please enter your passcode.' })
          next
        end
        entries = db.lookup_by_passcode(data['passcode'])
        if entries.empty?
          json_response(res, 404, { 'error' => 'No entry found for that passcode.' })
        else
          json_response(res, 200, { 'entries' => entries })
        end

      when ['GET', '/listings']
        listings = db.list_all(
          sport: req.query['sport'],
          role: req.query['role'],
          crag: req.query['crag'],
          status: req.query['status'],
          q: req.query['q']
        )
        all_matches = db.compute_matches(sport: req.query['sport'])
        counts = Hash.new(0)
        all_matches.each do |m|
          counts[m['host']['id']] += 1
          counts[m['seeker']['id']] += 1
        end
        listings.each { |l| l['match_count'] = counts[l['id']] }
        json_response(res, 200, { 'listings' => listings })

      when ['POST', '/listings']
        data = parse_json_body(req)
        if data.nil?
          json_response(res, 400, { 'error' => 'Invalid JSON body.' })
          next
        end
        listing, errors = db.create_listing(data)
        if errors.any?
          json_response(res, 400, { 'errors' => errors, 'error' => errors.first })
        else
          matches = db.compute_matches(sport: listing['sport'], listing_id: listing['id'])
          listing['match_count'] = matches.length
          json_response(res, 201, { 'listing' => listing, 'matches' => matches })
        end

      when ['GET', '/matches']
        matches = db.compute_matches(
          sport: req.query['sport'],
          listing_id: req.query['listing_id'],
          crag: req.query['crag']
        )
        json_response(res, 200, { 'matches' => matches, 'total' => matches.length })

      else
        if path =~ %r{^/listings/([a-f0-9]+)$}
          id = Regexp.last_match(1)
          case req.request_method
          when 'GET'
            listing = db.find_by_id(id)
            if listing
              matches = db.compute_matches(sport: listing['sport'], listing_id: id)
              listing['match_count'] = matches.length
              json_response(res, 200, { 'listing' => listing, 'matches' => matches })
            else
              json_response(res, 404, { 'error' => 'Listing not found.' })
            end
          when 'PUT', 'PATCH'
            data = parse_json_body(req)
            if data.nil?
              json_response(res, 400, { 'error' => 'Invalid JSON body.' })
              next
            end
            code, result = db.update_listing(id, data)
            case code
            when :ok
              matches = db.compute_matches(sport: result['sport'], listing_id: id)
              result['match_count'] = matches.length
              json_response(res, 200, { 'listing' => result, 'matches' => matches })
            when :not_found
              json_response(res, 404, { 'error' => result.first })
            when :unauthorized
              json_response(res, 403, { 'error' => result.first })
            else
              json_response(res, 400, { 'errors' => result, 'error' => result.first })
            end
          when 'DELETE'
            data = parse_json_body(req) || {}
            passcode = data['passcode'] || req.query['passcode']
            code, result = db.delete_listing(id, passcode)
            case code
            when :ok
              json_response(res, 200, result)
            when :not_found
              json_response(res, 404, { 'error' => result.first })
            when :unauthorized
              json_response(res, 403, { 'error' => result.first })
            end
          else
            json_response(res, 405, { 'error' => 'Method not allowed.' })
          end
        elsif path =~ %r{^/listings/([a-f0-9]+)/matches$} && req.request_method == 'GET'
          id = Regexp.last_match(1)
          listing = db.find_by_id(id)
          if listing
            matches = db.compute_matches(sport: listing['sport'], listing_id: id)
            json_response(res, 200, { 'listing' => listing, 'matches' => matches })
          else
            json_response(res, 404, { 'error' => 'Listing not found.' })
          end
        else
          json_response(res, 404, { 'error' => 'API endpoint not found.' })
        end
      end
    rescue StandardError => e
      warn "[API Error] #{e.class}: #{e.message}"
      json_response(res, 500, { 'error' => 'Internal server error.' })
    end
  end

  server
end

if __FILE__ == $PROGRAM_NAME
  db = Database.new(DB_PATH)
  server = build_server(db)
  trap('INT') { server.shutdown }
  trap('TERM') { server.shutdown }

  puts "=========================================="
  puts "  CampShare / 户外拼房 Server Running!"
  puts "  Local:  http://localhost:#{PORT}"
  local_lan_ips.each do |ip|
    puts "  Phone (same Wi-Fi): http://#{ip}:#{PORT}"
  end
  puts "  Database: #{DB_PATH}"
  puts "  Climbing demo passcodes: bishop-host | bishop-seeker | redrock-seeker"
  puts "  Ski demo passcodes:      tahoe-host  | tahoe-seeker  | mammoth-seeker"
  puts "=========================================="

  server.start
end
