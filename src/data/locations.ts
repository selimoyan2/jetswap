export interface CountryOption {
  code: string
  name: string      // Turkish name
  nameEn: string    // English name
  flag: string
  cities: string[]
}

export const TURKEY_CITIES: string[] = [
  'Adana', 'Adıyaman', 'Afyonkarahisar', 'Ağrı', 'Aksaray', 'Amasya', 'Ankara', 'Antalya',
  'Ardahan', 'Artvin', 'Aydın', 'Balıkesir', 'Bartın', 'Batman', 'Bayburt', 'Bilecik',
  'Bingöl', 'Bitlis', 'Bolu', 'Burdur', 'Bursa', 'Çanakkale', 'Çankırı', 'Çorum',
  'Denizli', 'Diyarbakır', 'Düzce', 'Edirne', 'Elazığ', 'Erzincan', 'Erzurum', 'Eskişehir',
  'Gaziantep', 'Giresun', 'Gümüşhane', 'Hakkâri', 'Hatay', 'Iğdır', 'Isparta', 'İstanbul',
  'İzmir', 'Kahramanmaraş', 'Karabük', 'Karaman', 'Kars', 'Kastamonu', 'Kayseri', 'Kilis',
  'Kırıkkale', 'Kırklareli', 'Kırşehir', 'Kocaeli', 'Konya', 'Kütahya', 'Malatya', 'Manisa',
  'Mardin', 'Mersin', 'Muğla', 'Muş', 'Nevşehir', 'Niğde', 'Ordu', 'Osmaniye',
  'Rize', 'Sakarya', 'Samsun', 'Şanlıurfa', 'Siirt', 'Sinop', 'Sivas', 'Şırnak',
  'Tekirdağ', 'Tokat', 'Trabzon', 'Tunceli', 'Uşak', 'Van', 'Yalova', 'Yozgat', 'Zonguldak'
]

export const GLOBAL_COUNTRIES: CountryOption[] = [
  { code: 'TR', name: 'Türkiye', nameEn: 'Turkey', flag: '🇹🇷', cities: TURKEY_CITIES },
  {
    code: 'US', name: 'Amerika Birleşik Devletleri', nameEn: 'United States', flag: '🇺🇸',
    cities: ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'San Jose', 'Austin', 'Jacksonville', 'San Francisco', 'Seattle', 'Denver', 'Boston', 'Miami', 'Atlanta', 'Las Vegas', 'Portland', 'Washington D.C.', 'Orlando', 'Detroit', 'Minneapolis']
  },
  {
    code: 'DE', name: 'Almanya', nameEn: 'Germany', flag: '🇩🇪',
    cities: ['Berlin', 'Hamburg', 'Munich', 'Cologne', 'Frankfurt', 'Stuttgart', 'Düsseldorf', 'Leipzig', 'Dortmund', 'Essen', 'Bremen', 'Dresden', 'Hanover', 'Nuremberg', 'Duisburg', 'Bonn', 'Mannheim', 'Karlsruhe']
  },
  {
    code: 'GB', name: 'Birleşik Krallık', nameEn: 'United Kingdom', flag: '🇬🇧',
    cities: ['London', 'Birmingham', 'Manchester', 'Glasgow', 'Liverpool', 'Leeds', 'Edinburgh', 'Bristol', 'Sheffield', 'Newcastle', 'Cardiff', 'Belfast', 'Nottingham', 'Leicester', 'Brighton', 'Oxford', 'Cambridge']
  },
  {
    code: 'FR', name: 'Fransa', nameEn: 'France', flag: '🇫🇷',
    cities: ['Paris', 'Marseille', 'Lyon', 'Toulouse', 'Nice', 'Nantes', 'Strasbourg', 'Montpellier', 'Bordeaux', 'Lille', 'Rennes', 'Reims', 'Grenoble', 'Cannes']
  },
  {
    code: 'NL', name: 'Hollanda', nameEn: 'Netherlands', flag: '🇳🇱',
    cities: ['Amsterdam', 'Rotterdam', 'The Hague', 'Utrecht', 'Eindhoven', 'Groningen', 'Tilburg', 'Almere', 'Breda', 'Nijmegen', 'Haarlem', 'Arnhem']
  },
  {
    code: 'IT', name: 'İtalya', nameEn: 'Italy', flag: '🇮🇹',
    cities: ['Rome', 'Milan', 'Naples', 'Turin', 'Palermo', 'Genoa', 'Bologna', 'Florence', 'Bari', 'Venice', 'Verona', 'Padua', 'Trieste']
  },
  {
    code: 'ES', name: 'İspanya', nameEn: 'Spain', flag: '🇪🇸',
    cities: ['Madrid', 'Barcelona', 'Valencia', 'Seville', 'Zaragoza', 'Málaga', 'Murcia', 'Palma', 'Bilbao', 'Alicante', 'Córdoba', 'Granada']
  },
  {
    code: 'CA', name: 'Kanada', nameEn: 'Canada', flag: '🇨🇦',
    cities: ['Toronto', 'Montreal', 'Vancouver', 'Calgary', 'Edmonton', 'Ottawa', 'Winnipeg', 'Quebec City', 'Hamilton', 'Halifax', 'Victoria']
  },
  {
    code: 'AU', name: 'Avustralya', nameEn: 'Australia', flag: '🇦🇺',
    cities: ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide', 'Gold Coast', 'Canberra', 'Newcastle', 'Hobart', 'Darwin']
  },
  {
    code: 'AZ', name: 'Azerbaycan', nameEn: 'Azerbaijan', flag: '🇦🇿',
    cities: ['Baku', 'Ganja', 'Sumqayit', 'Mingachevir', 'Lankaran', 'Nakhchivan', 'Sheki', 'Shirvan']
  },
  {
    code: 'AE', name: 'Birleşik Arap Emirlikleri', nameEn: 'United Arab Emirates', flag: '🇦🇪',
    cities: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Al Ain', 'Ajman', 'Ras Al Khaimah', 'Fujairah']
  },
  {
    code: 'SA', name: 'Suudi Arabistan', nameEn: 'Saudi Arabia', flag: '🇸🇦',
    cities: ['Riyadh', 'Jeddah', 'Mecca', 'Medina', 'Dammam', 'Khobar', 'Tabuk', 'Abha']
  },
  {
    code: 'CH', name: 'İsviçre', nameEn: 'Switzerland', flag: '🇨🇭',
    cities: ['Zurich', 'Geneva', 'Basel', 'Lausanne', 'Bern', 'Winterthur', 'Lucerne', 'St. Gallen', 'Lugano']
  },
  {
    code: 'AT', name: 'Avusturya', nameEn: 'Austria', flag: '🇦🇹',
    cities: ['Vienna', 'Graz', 'Linz', 'Salzburg', 'Innsbruck', 'Klagenfurt', 'Villach']
  },
  {
    code: 'BE', name: 'Belçika', nameEn: 'Belgium', flag: '🇧🇪',
    cities: ['Brussels', 'Antwerp', 'Ghent', 'Charleroi', 'Liège', 'Bruges', 'Leuven', 'Namur']
  },
  {
    code: 'SE', name: 'İsveç', nameEn: 'Sweden', flag: '🇸🇪',
    cities: ['Stockholm', 'Gothenburg', 'Malmö', 'Uppsala', 'Västerås', 'Örebro', 'Linköping', 'Helsingborg']
  },
  {
    code: 'NO', name: 'Norveç', nameEn: 'Norway', flag: '🇳🇴',
    cities: ['Oslo', 'Bergen', 'Trondheim', 'Stavanger', 'Drammen', 'Kristiansand', 'Tromsø']
  },
  {
    code: 'DK', name: 'Danimarka', nameEn: 'Denmark', flag: '🇩🇰',
    cities: ['Copenhagen', 'Aarhus', 'Odense', 'Aalborg', 'Esbjerg', 'Randers']
  },
  {
    code: 'FI', name: 'Finlandiya', nameEn: 'Finland', flag: '🇫🇮',
    cities: ['Helsinki', 'Espoo', 'Tampere', 'Vantaa', 'Oulu', 'Turku', 'Jyväskylä']
  },
  {
    code: 'PT', name: 'Portekiz', nameEn: 'Portugal', flag: '🇵🇹',
    cities: ['Lisbon', 'Porto', 'Braga', 'Coimbra', 'Faro', 'Funchal', 'Aveiro']
  },
  {
    code: 'GR', name: 'Yunanistan', nameEn: 'Greece', flag: '🇬🇷',
    cities: ['Athens', 'Thessaloniki', 'Patras', 'Heraklion', 'Larissa', 'Volos', 'Rhodes', 'Ioannina']
  },
  {
    code: 'PL', name: 'Polonya', nameEn: 'Poland', flag: '🇵🇱',
    cities: ['Warsaw', 'Kraków', 'Łódź', 'Wrocław', 'Poznań', 'Gdańsk', 'Szczecin', 'Katowice', 'Lublin']
  },
  {
    code: 'CZ', name: 'Çekya', nameEn: 'Czechia', flag: '🇨🇿',
    cities: ['Prague', 'Brno', 'Ostrava', 'Plzeň', 'Liberec', 'Olomouc']
  },
  {
    code: 'HU', name: 'Macaristan', nameEn: 'Hungary', flag: '🇭🇺',
    cities: ['Budapest', 'Debrecen', 'Szeged', 'Miskolc', 'Pécs', 'Győr']
  },
  {
    code: 'RO', name: 'Romanya', nameEn: 'Romania', flag: '🇷🇴',
    cities: ['Bucharest', 'Cluj-Napoca', 'Timișoara', 'Iași', 'Constanța', 'Brașov', 'Sibiu']
  },
  {
    code: 'BG', name: 'Bulgaristan', nameEn: 'Bulgaria', flag: '🇧🇬',
    cities: ['Sofia', 'Plovdiv', 'Varna', 'Burgas', 'Ruse', 'Stara Zagora']
  },
  {
    code: 'IE', name: 'İrlanda', nameEn: 'Ireland', flag: '🇮🇪',
    cities: ['Dublin', 'Cork', 'Limerick', 'Galway', 'Waterford']
  },
  {
    code: 'JP', name: 'Japonya', nameEn: 'Japan', flag: '🇯🇵',
    cities: ['Tokyo', 'Yokohama', 'Osaka', 'Nagoya', 'Sapporo', 'Fukuoka', 'Kobe', 'Kyoto', 'Hiroshima', 'Sendai']
  },
  {
    code: 'KR', name: 'Güney Kore', nameEn: 'South Korea', flag: '🇰🇷',
    cities: ['Seoul', 'Busan', 'Incheon', 'Daegu', 'Daejeon', 'Gwangju', 'Suwon', 'Ulsan']
  },
  {
    code: 'CN', name: 'Çin', nameEn: 'China', flag: '🇨🇳',
    cities: ['Shanghai', 'Beijing', 'Shenzhen', 'Guangzhou', 'Chengdu', 'Hangzhou', 'Wuhan', 'Xi\'an', 'Nanjing', 'Hong Kong']
  },
  {
    code: 'SG', name: 'Singapur', nameEn: 'Singapore', flag: '🇸🇬',
    cities: ['Singapore']
  },
  {
    code: 'IN', name: 'Hindistan', nameEn: 'India', flag: '🇮🇳',
    cities: ['Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Ahmedabad', 'Jaipur']
  },
  {
    code: 'MY', name: 'Malezya', nameEn: 'Malaysia', flag: '🇲🇾',
    cities: ['Kuala Lumpur', 'George Town', 'Johor Bahru', 'Ipoh', 'Shah Alam', 'Kota Kinabalu']
  },
  {
    code: 'ID', name: 'Endonezya', nameEn: 'Indonesia', flag: '🇮🇩',
    cities: ['Jakarta', 'Surabaya', 'Bandung', 'Medan', 'Bali / Denpasar', 'Yogyakarta', 'Makassar']
  },
  {
    code: 'TH', name: 'Tayland', nameEn: 'Thailand', flag: '🇹🇭',
    cities: ['Bangkok', 'Chiang Mai', 'Phuket', 'Pattaya', 'Hat Yai', 'Khon Kaen']
  },
  {
    code: 'VN', name: 'Vietnam', nameEn: 'Vietnam', flag: '🇻🇳',
    cities: ['Ho Chi Minh City', 'Hanoi', 'Da Nang', 'Hai Phong', 'Can Tho', 'Nha Trang']
  },
  {
    code: 'PH', name: 'Filipinler', nameEn: 'Philippines', flag: '🇵🇭',
    cities: ['Manila', 'Quezon City', 'Cebu City', 'Davao City', 'Makati', 'Iloilo City']
  },
  {
    code: 'TW', name: 'Tayvan', nameEn: 'Taiwan', flag: '🇹🇼',
    cities: ['Taipei', 'Kaohsiung', 'Taichung', 'Tainan', 'Hsinchu']
  },
  {
    code: 'NZ', name: 'Yeni Zelanda', nameEn: 'New Zealand', flag: '🇳🇿',
    cities: ['Auckland', 'Wellington', 'Christchurch', 'Hamilton', 'Tauranga', 'Dunedin']
  },
  {
    code: 'BR', name: 'Brezilya', nameEn: 'Brazil', flag: '🇧🇷',
    cities: ['São Paulo', 'Rio de Janeiro', 'Brasília', 'Salvador', 'Fortaleza', 'Belo Horizonte', 'Curitiba', 'Porto Alegre', 'Recife']
  },
  {
    code: 'MX', name: 'Meksika', nameEn: 'Mexico', flag: '🇲🇽',
    cities: ['Mexico City', 'Guadalajara', 'Monterrey', 'Puebla', 'Tijuana', 'Cancún', 'Mérida', 'Querétaro']
  },
  {
    code: 'AR', name: 'Arjantin', nameEn: 'Argentina', flag: '🇦🇷',
    cities: ['Buenos Aires', 'Córdoba', 'Rosario', 'Mendoza', 'La Plata', 'Mar del Plata']
  },
  {
    code: 'CO', name: 'Kolombiya', nameEn: 'Colombia', flag: '🇨🇴',
    cities: ['Bogotá', 'Medellín', 'Cali', 'Barranquilla', 'Cartagena']
  },
  {
    code: 'CL', name: 'Şili', nameEn: 'Chile', flag: '🇨🇱',
    cities: ['Santiago', 'Valparaíso', 'Concepción', 'Antofagasta', 'Viña del Mar']
  },
  {
    code: 'RU', name: 'Rusya', nameEn: 'Russia', flag: '🇷🇺',
    cities: ['Moscow', 'Saint Petersburg', 'Novosibirsk', 'Yekaterinburg', 'Kazan', 'Nizhny Novgorod', 'Sochi']
  },
  {
    code: 'UA', name: 'Ukrayna', nameEn: 'Ukraine', flag: '🇺🇦',
    cities: ['Kyiv', 'Lviv', 'Odesa', 'Kharkiv', 'Dnipro']
  },
  {
    code: 'KZ', name: 'Kazakistan', nameEn: 'Kazakhstan', flag: '🇰🇿',
    cities: ['Almaty', 'Astana', 'Shymkent', 'Karaganda', 'Aktobe']
  },
  {
    code: 'UZ', name: 'Özbekistan', nameEn: 'Uzbekistan', flag: '🇺🇿',
    cities: ['Tashkent', 'Samarkand', 'Bukhara', 'Namangan', 'Andijan']
  },
  {
    code: 'GE', name: 'Gürcistan', nameEn: 'Georgia', flag: '🇬🇪',
    cities: ['Tbilisi', 'Batumi', 'Kutaisi', 'Rustavi']
  },
  {
    code: 'CY', name: 'Kıbrıs', nameEn: 'Cyprus', flag: '🇨🇾',
    cities: ['Lefkoşa / Nicosia', 'Girne / Kyrenia', 'Gazimağusa / Famagusta', 'Limassol', 'Larnaca', 'Paphos']
  },
  {
    code: 'QA', name: 'Katar', nameEn: 'Qatar', flag: '🇶🇦',
    cities: ['Doha', 'Al Wakrah', 'Al Khor', 'Lusail']
  },
  {
    code: 'KW', name: 'Kuveyt', nameEn: 'Kuwait', flag: '🇰🇼',
    cities: ['Kuwait City', 'Hawalli', 'Salmiya', 'Al Ahmadi']
  },
  {
    code: 'EG', name: 'Mısır', nameEn: 'Egypt', flag: '🇪🇬',
    cities: ['Cairo', 'Alexandria', 'Giza', 'Sharm El Sheikh', 'Hurghada', 'Luxor']
  },
  {
    code: 'MA', name: 'Fas', nameEn: 'Morocco', flag: '🇲🇦',
    cities: ['Casablanca', 'Rabat', 'Marrakesh', 'Tangier', 'Fes', 'Agadir']
  },
  {
    code: 'ZA', name: 'Güney Afrika', nameEn: 'South Africa', flag: '🇿🇦',
    cities: ['Johannesburg', 'Cape Town', 'Durban', 'Pretoria', 'Port Elizabeth']
  },
  {
    code: 'NG', name: 'Nijerya', nameEn: 'Nigeria', flag: '🇳🇬',
    cities: ['Lagos', 'Abuja', 'Port Harcourt', 'Ibadan', 'Kano']
  },
  {
    code: 'HR', name: 'Hırvatistan', nameEn: 'Croatia', flag: '🇭🇷',
    cities: ['Zagreb', 'Split', 'Rijeka', 'Osijek', 'Dubrovnik']
  },
  {
    code: 'RS', name: 'Sırbistan', nameEn: 'Serbia', flag: '🇷🇸',
    cities: ['Belgrade', 'Novi Sad', 'Niš', 'Kragujevac']
  },
  {
    code: 'GLOBAL', name: 'Diğer Ülke / Global', nameEn: 'Other Country / Global', flag: '🌍',
    cities: []
  },
]

// Backward-compatible export used by existing modals/forms
export const COUNTRIES = GLOBAL_COUNTRIES

export function getCountryByCode(code?: string | null): CountryOption | undefined {
  if (!code) return undefined
  const upper = code.trim().toUpperCase()
  return GLOBAL_COUNTRIES.find(c => c.code === upper)
}

export function getCitiesForCountry(code?: string | null): string[] {
  const country = getCountryByCode(code)
  return country ? country.cities : []
}

const TIMEZONE_TO_COUNTRY: Record<string, string> = {
  'Europe/Istanbul': 'TR',
  'Asia/Istanbul': 'TR',
  'Europe/Berlin': 'DE',
  'Europe/London': 'GB',
  'Europe/Paris': 'FR',
  'Europe/Amsterdam': 'NL',
  'Europe/Rome': 'IT',
  'Europe/Madrid': 'ES',
  'Europe/Zurich': 'CH',
  'Europe/Vienna': 'AT',
  'Europe/Brussels': 'BE',
  'Europe/Stockholm': 'SE',
  'Europe/Oslo': 'NO',
  'Europe/Copenhagen': 'DK',
  'Europe/Helsinki': 'FI',
  'Europe/Lisbon': 'PT',
  'Europe/Athens': 'GR',
  'Europe/Warsaw': 'PL',
  'Europe/Prague': 'CZ',
  'Europe/Budapest': 'HU',
  'Europe/Bucharest': 'RO',
  'Europe/Sofia': 'BG',
  'Europe/Dublin': 'IE',
  'Europe/Kyiv': 'UA',
  'Europe/Moscow': 'RU',
  'Europe/Belgrade': 'RS',
  'Europe/Zagreb': 'HR',
  'Asia/Baku': 'AZ',
  'Asia/Dubai': 'AE',
  'Asia/Riyadh': 'SA',
  'Asia/Qatar': 'QA',
  'Asia/Kuwait': 'KW',
  'Asia/Tokyo': 'JP',
  'Asia/Seoul': 'KR',
  'Asia/Shanghai': 'CN',
  'Asia/Singapore': 'SG',
  'Asia/Kolkata': 'IN',
  'Asia/Kuala_Lumpur': 'MY',
  'Asia/Jakarta': 'ID',
  'Asia/Bangkok': 'TH',
  'Asia/Ho_Chi_Minh': 'VN',
  'Asia/Manila': 'PH',
  'Asia/Taipei': 'TW',
  'Asia/Almaty': 'KZ',
  'Asia/Tashkent': 'UZ',
  'Asia/Tbilisi': 'GE',
  'Asia/Nicosia': 'CY',
  'America/New_York': 'US',
  'America/Chicago': 'US',
  'America/Denver': 'US',
  'America/Los_Angeles': 'US',
  'America/Phoenix': 'US',
  'America/Toronto': 'CA',
  'America/Vancouver': 'CA',
  'America/Sao_Paulo': 'BR',
  'America/Mexico_City': 'MX',
  'America/Argentina/Buenos_Aires': 'AR',
  'America/Bogota': 'CO',
  'America/Santiago': 'CL',
  'Australia/Sydney': 'AU',
  'Australia/Melbourne': 'AU',
  'Australia/Brisbane': 'AU',
  'Australia/Perth': 'AU',
  'Pacific/Auckland': 'NZ',
  'Africa/Cairo': 'EG',
  'Africa/Casablanca': 'MA',
  'Africa/Johannesburg': 'ZA',
  'Africa/Lagos': 'NG',
}

export function guessCountryFromTimeZone(timeZone?: string | null): string | null {
  if (!timeZone) return null
  return TIMEZONE_TO_COUNTRY[timeZone] || null
}
