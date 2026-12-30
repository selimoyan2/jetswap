import { prisma } from '@/lib/prisma'

export const DEFAULT_CATEGORIES = [
  { slug: 'telefon', nameTr: 'Telefon & Mobil', nameEn: 'Phones & Mobile', icon: 'Smartphone' },
  { slug: 'bilgisayar', nameTr: 'Bilgisayar & Donanım', nameEn: 'Computers & Tech', icon: 'Laptop' },
  { slug: 'tablet-giyilebilir', nameTr: 'Tablet & Akıllı Saat', nameEn: 'Tablets & Wearables', icon: 'Tablet' },
  { slug: 'fotograf-kamera', nameTr: 'Fotoğraf, Video & Drone', nameEn: 'Cameras, Video & Drones', icon: 'Camera' },
  { slug: 'oyun-konsolu', nameTr: 'Oyun Konsolu & Gaming', nameEn: 'Gaming & Consoles', icon: 'Gamepad2' },
  { slug: 'tv-ses-sistemleri', nameTr: 'TV, Ses & Kulaklık', nameEn: 'TV, Audio & Headphones', icon: 'Headphones' },
  { slug: 'akilli-ev-iot', nameTr: 'Akıllı Ev & Elektronik', nameEn: 'Smart Home & Electronics', icon: 'Cpu' },
  { slug: 'muzik-aletleri', nameTr: 'Müzik Aletleri & Stüdyo', nameEn: 'Musical Instruments & Studio', icon: 'Guitar' },
  { slug: 'ev-mobilya', nameTr: 'Ev, Mobilya & Dekorasyon', nameEn: 'Home, Furniture & Decor', icon: 'Home' },
  { slug: 'beyaz-esya-mutfak', nameTr: 'Küçük Ev Aletleri & Mutfak', nameEn: 'Appliances & Kitchen', icon: 'Coffee' },
  { slug: 'moda-giyim', nameTr: 'Moda, Giyim & Giyim Aksesuar', nameEn: 'Fashion & Apparel', icon: 'Shirt' },
  { slug: 'ayakkabi-canta', nameTr: 'Ayakkabı, Sneaker & Çanta', nameEn: 'Shoes, Sneakers & Bags', icon: 'ShoppingBag' },
  { slug: 'saat-koleksiyon', nameTr: 'Saat, Takı & Koleksiyon', nameEn: 'Watches, Jewelry & Collectibles', icon: 'Watch' },
  { slug: 'spor-outdoor', nameTr: 'Spor, Fitness & Outdoor', nameEn: 'Sports, Fitness & Outdoors', icon: 'Dumbbell' },
  { slug: 'kamp-doga', nameTr: 'Kamp, Karavan & Doğa', nameEn: 'Camping & Adventure', icon: 'Tent' },
  { slug: 'bisiklet-surus', nameTr: 'Bisiklet, Scooter & E-Mobilite', nameEn: 'Bikes, Scooters & E-Mobility', icon: 'Bike' },
  { slug: 'arac-vasita', nameTr: 'Motosiklet, Araç & Oto Aksesuar', nameEn: 'Vehicles, Motors & Auto Parts', icon: 'Car' },
  { slug: 'kitap-kirtasiye', nameTr: 'Kitap, Plak & Kırtasiye', nameEn: 'Books, Vinyl & Stationery', icon: 'BookOpen' },
  { slug: 'hobi-kutu-oyunu', nameTr: 'Hobi, Kutu Oyunu & Model', nameEn: 'Hobbies, Board Games & Models', icon: 'Puzzle' },
  { slug: 'sanat-el-emegi', nameTr: 'Sanat, Antika & El Emeği', nameEn: 'Art, Antiques & Handmade', icon: 'Palette' },
  { slug: 'bebek-cocuk-oyuncak', nameTr: 'Bebek, Çocuk & Oyuncak', nameEn: 'Baby, Kids & Toys', icon: 'Baby' },
  { slug: 'evcil-hayvan', nameTr: 'Evcil Hayvan Malzemeleri', nameEn: 'Pet Supplies & Accessories', icon: 'PawPrint' },
  { slug: 'alet-bahce-atolye', nameTr: 'Yapı Market, Alet & Bahçe', nameEn: 'Tools, DIY & Garden', icon: 'Wrench' },
  { slug: 'ofis-is', nameTr: 'Ofis, Ergonomi & İş Ekipmanı', nameEn: 'Office & Workspace Gear', icon: 'Briefcase' },
  { slug: 'saglik-kisisel-bakim', nameTr: 'Kişisel Bakım & Wellness', nameEn: 'Personal Care & Wellness', icon: 'HeartPulse' },
  { slug: 'seyahat-valiz', nameTr: 'Seyahat, Valiz & Sırt Çantası', nameEn: 'Travel, Luggage & Backpacks', icon: 'Luggage' },
  { slug: 'bilet-etkinlik', nameTr: 'Etkinlik, Kurs & Deneyim', nameEn: 'Events, Courses & Experiences', icon: 'Ticket' },
  { slug: 'hizmet-beceri-takas', nameTr: 'Beceri, Hizmet & Freelance Takas', nameEn: 'Skills & Service Barter', icon: 'Sparkles' },
]

let categoriesSyncedInProcess = false

/**
 * Ensures all canonical global categories exist in PostgreSQL.
 * Runs idempotently with skipDuplicates once per server cold start.
 */
export async function ensureDefaultCategories(): Promise<void> {
  if (categoriesSyncedInProcess) return
  try {
    await prisma.category.createMany({
      data: DEFAULT_CATEGORIES.map(c => ({
        slug: c.slug,
        nameTr: c.nameTr,
        nameEn: c.nameEn,
        icon: c.icon,
      })),
      skipDuplicates: true,
    })
    categoriesSyncedInProcess = true
  } catch (err) {
    console.warn('ensureDefaultCategories warning:', err)
  }
}

/**
 * Ensures a category exists in the database by ID or Slug.
 * If not found, attempts to upsert from default categories so foreign key constraint is satisfied.
 */
export async function resolveCategoryId(categoryIdOrSlug: string): Promise<string | null> {
  if (!categoryIdOrSlug) return null

  try {
    const existing = await prisma.category.findFirst({
      where: {
        OR: [
          { id: categoryIdOrSlug },
          { slug: categoryIdOrSlug },
        ]
      }
    })

    if (existing) {
      return existing.id
    }

    // Check if it matches a known default category by slug
    const matchedDefault = DEFAULT_CATEGORIES.find(
      c => c.slug === categoryIdOrSlug || c.slug === categoryIdOrSlug.toLowerCase()
    )

    if (matchedDefault) {
      const created = await prisma.category.upsert({
        where: { slug: matchedDefault.slug },
        update: {},
        create: {
          slug: matchedDefault.slug,
          nameTr: matchedDefault.nameTr,
          nameEn: matchedDefault.nameEn,
          icon: matchedDefault.icon,
        }
      })
      return created.id
    }

    // Fallback: pick the first category in DB or seed first default
    const anyCat = await prisma.category.findFirst()
    if (anyCat) return anyCat.id

    const fallback = await prisma.category.create({
      data: {
        slug: DEFAULT_CATEGORIES[0].slug,
        nameTr: DEFAULT_CATEGORIES[0].nameTr,
        nameEn: DEFAULT_CATEGORIES[0].nameEn,
        icon: DEFAULT_CATEGORIES[0].icon,
      }
    })
    return fallback.id
  } catch (err) {
    console.error('Category resolution error:', err)
    return null
  }
}
