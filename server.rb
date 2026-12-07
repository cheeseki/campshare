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
require 'uri'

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
        listing_url TEXT NOT NULL DEFAULT '',
        notes TEXT NOT NULL DEFAULT '',
        contact TEXT NOT NULL,
        display_name TEXT NOT NULL,
        group_code TEXT NOT NULL DEFAULT '',
        group_code_normalized TEXT NOT NULL DEFAULT '',
        passcode_hash TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open', 'filled')),
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_listings_role_status ON listings(role, status);
      CREATE INDEX IF NOT EXISTS idx_listings_crag ON listings(crag_normalized);
    SQL

    cols = exec_sql('PRAGMA table_info(listings);', json_output: true).map { |c| c['name'] }
    unless cols.include?('sport')
      exec_sql("ALTER TABLE listings ADD COLUMN sport TEXT NOT NULL DEFAULT 'climbing';")
    end
    unless cols.include?('group_code')
      exec_sql("ALTER TABLE listings ADD COLUMN group_code TEXT NOT NULL DEFAULT '';")
    end
    unless cols.include?('group_code_normalized')
      exec_sql("ALTER TABLE listings ADD COLUMN group_code_normalized TEXT NOT NULL DEFAULT '';")
    end
    unless cols.include?('listing_url')
      exec_sql("ALTER TABLE listings ADD COLUMN listing_url TEXT NOT NULL DEFAULT '';")
    end
    exec_sql("UPDATE listings SET group_code_normalized = LOWER(TRIM(group_code)) WHERE TRIM(group_code) != '' AND group_code_normalized != LOWER(TRIM(group_code));")
    exec_sql('CREATE INDEX IF NOT EXISTS idx_listings_sport_status ON listings(sport, status);')
    exec_sql('CREATE INDEX IF NOT EXISTS idx_listings_sport_status_end ON listings(sport, status, end_date);')
    exec_sql('CREATE INDEX IF NOT EXISTS idx_listings_end_date ON listings(end_date);')
    exec_sql('CREATE INDEX IF NOT EXISTS idx_listings_group_end ON listings(group_code_normalized, status, end_date);')
  end

  def today_iso
    (Time.now.utc - 86_400).strftime('%Y-%m-%d')
  end

  def purge_expired!
    exec_sql("DELETE FROM listings WHERE end_date < #{sql_str(today_iso)};")
  end

  def group_has_active_entries?(group_code)
    norm = normalize_group_code(group_code)
    return false if norm.empty?
    purge_expired!
    rows = exec_sql("SELECT COUNT(*) AS c FROM listings WHERE group_code_normalized = #{sql_str(norm)};", json_output: true)
    rows.first && rows.first['c'].to_i > 0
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

  def normalize_group_code(code)
    code.to_s.strip.downcase
  end

  def normalize_listing_url(raw)
    s = raw.to_s.strip
    return '' if s.empty?
    return nil if s.length > 500
    candidate = s
    unless candidate.match?(/\Ahttps?:\/\//i)
      return nil if candidate.match?(/\A[a-z][a-z0-9+.-]*:/i)
      if candidate.match?(/\A[a-z0-9-]+(\.[a-z0-9-]+)+([\/?#].*)?\z/i)
        candidate = "https://#{candidate}"
      else
        return nil
      end
    end
    uri = URI.parse(candidate)
    return nil unless %w[http https].include?(uri.scheme&.downcase)
    return nil if uri.host.nil? || !uri.host.include?('.')
    uri.to_s
  rescue URI::InvalidURIError
    nil
  end

  def locations_with_community
    catalog = {
      'climbing' => LOCATION_CATALOG['climbing'].map(&:dup),
      'ski' => LOCATION_CATALOG['ski'].map(&:dup)
    }

    rows = exec_sql("SELECT DISTINCT sport, crag FROM listings WHERE status = 'open' AND end_date >= #{sql_str(today_iso)} AND group_code_normalized = '' AND TRIM(group_code) = '';", json_output: true)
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
      'listing_url' => row['listing_url'].to_s,
      'notes' => row['notes'],
      'contact' => row['contact'],
      'display_name' => row['display_name'],
      'group_code' => row['group_code'].to_s,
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

  def list_all(sport: nil, role: nil, crag: nil, status: nil, q: nil, group_code: '', include_expired: false, all_groups: false)
    clauses = []
    clauses << "end_date >= #{sql_str(today_iso)}" unless include_expired
    unless all_groups
      norm_gc = normalize_group_code(group_code)
      if norm_gc.empty?
        clauses << "group_code_normalized = '' AND TRIM(group_code) = ''"
      else
        clauses << "group_code_normalized = #{sql_str(norm_gc)}"
      end
    end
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
             room_type, tags, listing_url, notes, contact, display_name, group_code, status, created_at, updated_at
      FROM listings
      #{where_sql}
      ORDER BY CASE WHEN status = 'open' THEN 0 ELSE 1 END, start_date ASC, created_at DESC;
    SQL
    rows.map { |r| format_listing(r) }
  end

  def find_by_id(id, include_secret: false)
    cols = 'id, sport, role, title, crag, start_date, end_date, spots, price_per_night, room_type, tags, listing_url, notes, contact, display_name, group_code, status, created_at, updated_at'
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
        today_d = Date.iso8601(today_iso)
        errors << 'End date must be after start date.' unless ed > sd
        errors << 'Check-out date cannot be in the past.' if ed < today_d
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

    if data.key?('display_name') && !data['display_name'].nil?
      name = data['display_name'].to_s.strip
      errors << 'Your name / nickname must be at most 50 chars.' if name.length > 50
    end

    if data.key?('group_code') && !data['group_code'].nil?
      gc = data['group_code'].to_s.strip
      if !gc.empty? && (gc.length < 3 || gc.length > 40)
        errors << 'Group code must be 3–40 characters (or leave blank for public).'
      end
    end

    if data.key?('listing_url') && !data['listing_url'].nil? && !data['listing_url'].to_s.strip.empty?
      if normalize_listing_url(data['listing_url']).nil?
        errors << 'Listing link must be a valid http(s) URL (e.g. https://www.airbnb.com/rooms/...).'
      end
    end

    unless partial
      passcode = data['passcode'].to_s.strip
      gc = data['group_code'].to_s.strip
      if passcode.length < 3 || passcode.length > 40
        errors << 'Personal passcode must be at least 3 characters.'
      elsif !gc.empty? && normalize_group_code(passcode) == normalize_group_code(gc)
        errors << 'Personal edit passcode must be different from the group code.'
      end
    end

    errors
  end

  def create_listing(data)
    purge_expired!
    sport = VALID_SPORTS.include?(data['sport']) ? data['sport'] : 'climbing'
    payload = data.merge('sport' => sport)
    errors = validate_payload(payload, partial: false)
    return [nil, errors] unless errors.empty?

    group_code = payload['group_code'].to_s.strip
    group_mode = data['group_mode'] == 'join' ? 'join' : 'create'
    if !group_code.empty? && group_mode == 'create' && group_has_active_entries?(group_code)
      return [:conflict, ["Group code \"#{group_code}\" is already active. Please choose another code, or switch to \"Join Existing Group\"."]]
    end

    id = SecureRandom.hex(6)
    now = Time.now.utc.iso8601
    tags = Array(payload['tags']).map(&:to_s).select { |t| VALID_TAGS.include?(t) }.uniq
    room_type = VALID_ROOM_TYPES.include?(payload['room_type']) ? payload['room_type'] : 'flexible'
    crag = payload['crag'].to_s.strip
    group_code = payload['group_code'].to_s.strip
    group_code_norm = normalize_group_code(group_code)
    listing_url = normalize_listing_url(payload['listing_url']) || ''
    price = payload['price_per_night'].to_s.strip.empty? ? nil : Integer(payload['price_per_night'])

    exec_sql(<<~SQL)
      INSERT INTO listings (
        id, sport, role, title, crag, crag_normalized, start_date, end_date, spots,
        price_per_night, room_type, tags, listing_url, notes, contact, display_name,
        group_code, group_code_normalized, passcode_hash, status, created_at, updated_at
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
        #{sql_str(listing_url)},
        #{sql_str(payload['notes'].to_s.strip[0, 1000])},
        #{sql_str(payload['contact'].to_s.strip)},
        #{sql_str(payload['display_name'].to_s.strip)},
        #{sql_str(group_code)},
        #{sql_str(group_code_norm)},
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
      'listing_url' => data.key?('listing_url') ? data['listing_url'] : existing['listing_url'],
      'notes' => data.key?('notes') ? data['notes'] : existing['notes'],
      'contact' => data.key?('contact') ? data['contact'] : existing['contact'],
      'display_name' => data.key?('display_name') ? data['display_name'] : existing['display_name'],
      'status' => data.key?('status') ? data['status'] : existing['status']
    }

    errors = validate_payload(merged, partial: true)
    return [:bad_request, errors] unless errors.empty?

    tags = Array(merged['tags']).map(&:to_s).select { |t| VALID_TAGS.include?(t) }.uniq
    crag = merged['crag'].to_s.strip
    listing_url = normalize_listing_url(merged['listing_url']) || ''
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
        listing_url = #{sql_str(listing_url)},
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
    today = today_iso
    return nil unless host['sport'] == seeker['sport']
    return nil unless normalize_group_code(host['group_code']) == normalize_group_code(seeker['group_code'])
    return nil unless host['status'] == 'open' && seeker['status'] == 'open'
    return nil if host['end_date'].to_s < today || seeker['end_date'].to_s < today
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

  def compute_matches(sport: nil, listing_id: nil, crag: nil, group_code: '')
    open_listings = list_all(sport: sport, status: 'open', group_code: group_code)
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

  def lookup_by_code(passcode)
    code = passcode.to_s.strip
    return nil if code.empty?

    rows = exec_sql(<<~SQL, json_output: true)
      SELECT id, sport, role, title, crag, start_date, end_date, spots, price_per_night,
             room_type, tags, listing_url, notes, contact, display_name, group_code, passcode_hash, status, created_at, updated_at
      FROM listings
      WHERE end_date >= #{sql_str(today_iso)}
      ORDER BY created_at DESC;
    SQL

    matched_listings = rows.select { |r| verify_passcode(code, r['passcode_hash']) }
                           .map { |r| format_listing(r) }

    if matched_listings.any?
      entries = matched_listings.map do |listing|
        matches = compute_matches(sport: listing['sport'], listing_id: listing['id'], group_code: listing['group_code'])
        listing['match_count'] = matches.length
        {
          'listing' => listing,
          'matches' => matches
        }
      end
      return { 'mode' => 'personal', 'entries' => entries }
    end

    group_listings = list_all(status: 'open', group_code: code)
    if group_listings.any?
      return {
        'mode' => 'group',
        'group_code' => group_listings.first['group_code'],
        'listings' => group_listings
      }
    end

    nil
  end

  def stats_by_sport
    open_all = list_all(status: 'open', group_code: '')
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
        db.purge_expired!
        json_response(res, 200, { 'locations' => db.locations_with_community })

      when ['GET', '/stats']
        db.purge_expired!
        json_response(res, 200, db.stats_by_sport)

      when ['POST', '/lookup']
        db.purge_expired!
        data = parse_json_body(req)
        if data.nil? || data['passcode'].to_s.strip.empty?
          json_response(res, 400, { 'error' => 'Please enter a passcode or group code.' })
          next
        end
        result = db.lookup_by_code(data['passcode'])
        if result.nil?
          json_response(res, 404, { 'error' => 'No entry or group found for that code.' })
        else
          json_response(res, 200, result)
        end

      when ['GET', '/listings']
        db.purge_expired!
        group_param = req.query['group_code'].to_s
        listings = db.list_all(
          sport: req.query['sport'],
          role: req.query['role'],
          crag: req.query['crag'],
          status: req.query['status'],
          q: req.query['q'],
          group_code: group_param
        )
        all_matches = db.compute_matches(sport: req.query['sport'], group_code: group_param)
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
        if listing == :conflict
          json_response(res, 409, { 'error_code' => 'GROUP_CODE_TAKEN', 'group_code' => data['group_code'].to_s.strip, 'error' => errors.first })
        elsif errors.any?
          json_response(res, 400, { 'errors' => errors, 'error' => errors.first })
        else
          matches = db.compute_matches(sport: listing['sport'], listing_id: listing['id'], group_code: listing['group_code'])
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
            req_gc = db.normalize_group_code(req.query['group_code'])
            if listing && (listing['group_code'].to_s.strip.empty? || db.normalize_group_code(listing['group_code']) == req_gc)
              matches = db.compute_matches(sport: listing['sport'], listing_id: id, group_code: listing['group_code'])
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
              matches = db.compute_matches(sport: result['sport'], listing_id: id, group_code: result['group_code'])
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
          req_gc = db.normalize_group_code(req.query['group_code'])
          if listing && (listing['group_code'].to_s.strip.empty? || db.normalize_group_code(listing['group_code']) == req_gc)
            matches = db.compute_matches(sport: listing['sport'], listing_id: id, group_code: listing['group_code'])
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
  puts "=========================================="

  server.start
end
