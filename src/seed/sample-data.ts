export interface SeedCategory {
  nameTa: string
  nameEn: string
  slug: string
  descriptionTa: string
  descriptionEn: string
  sortOrder: number
  subcategories: Array<{ nameTa: string; nameEn: string; slug: string }>
}

export const SEED_CATEGORIES: SeedCategory[] = [
  {
    nameTa: 'தமிழ்',
    nameEn: 'Tamil',
    slug: 'tamil',
    descriptionTa: 'இலக்கியம், மொழி, வரலாறு, புத்தகங்கள் மற்றும் பண்பாட்டுக் கட்டுரைகள்.',
    descriptionEn: 'Essays on Tamil literature, language, history, books, and culture.',
    sortOrder: 1,
    subcategories: [
      { nameTa: 'இலக்கியம்', nameEn: 'Literature', slug: 'ilakkiyam' },
      { nameTa: 'மொழி', nameEn: 'Language', slug: 'mozhi' },
      { nameTa: 'வரலாறு', nameEn: 'History', slug: 'varalaru' },
      { nameTa: 'புத்தகங்கள்', nameEn: 'Books', slug: 'puthagangal' },
      { nameTa: 'பண்பாடு', nameEn: 'Culture', slug: 'panpaadu' },
    ],
  },
  {
    nameTa: 'சினிமா',
    nameEn: 'Cinema',
    slug: 'cinema',
    descriptionTa: 'தமிழ் மற்றும் உலகத் திரைப்பட விமர்சனங்கள், நேர்காணல்கள், இசை மற்றும் செய்திகள்.',
    descriptionEn: 'Film reviews, interviews, music essays, and cinema dispatches.',
    sortOrder: 2,
    subcategories: [
      { nameTa: 'விமர்சனங்கள்', nameEn: 'Reviews', slug: 'vimarsanangal' },
      { nameTa: 'நேர்காணல்கள்', nameEn: 'Interviews', slug: 'nerkaanangal' },
      { nameTa: 'இசை', nameEn: 'Music', slug: 'isai' },
      { nameTa: 'உலக சினிமா', nameEn: 'World Cinema', slug: 'ulaga-cinema' },
      { nameTa: 'செய்திகள்', nameEn: 'News', slug: 'seithigal' },
    ],
  },
  {
    nameTa: 'ஆன்மீகம்',
    nameEn: 'Spirituality',
    slug: 'aanmeegam',
    descriptionTa: 'கோயில்கள், சித்தர்கள், பக்தி இலக்கியம், தியானம் மற்றும் தத்துவப் பார்வைகள்.',
    descriptionEn: 'Temples, Siddhar traditions, devotional literature, meditation, and philosophy.',
    sortOrder: 3,
    subcategories: [
      { nameTa: 'கோயில்கள்', nameEn: 'Temples', slug: 'koyilgal' },
      { nameTa: 'சித்தர்கள்', nameEn: 'Siddhars', slug: 'siddhargal' },
      { nameTa: 'பக்தி இலக்கியம்', nameEn: 'Devotional Lit', slug: 'bhakthi-ilakkiyam' },
      { nameTa: 'தியானம்', nameEn: 'Meditation', slug: 'thiyanam' },
      { nameTa: 'தத்துவம்', nameEn: 'Philosophy', slug: 'thathuvam' },
    ],
  },
  {
    nameTa: 'சமூகம்',
    nameEn: 'Society',
    slug: 'samugam',
    descriptionTa: 'கல்வி, சுற்றுச்சூழல், நலவாழ்வு, பொருளாதாரம் மற்றும் நமது சமகாலப் போக்குகள்.',
    descriptionEn: 'Education, environment, wellbeing, economy, and contemporary Tamil society.',
    sortOrder: 4,
    subcategories: [
      { nameTa: 'கல்வி', nameEn: 'Education', slug: 'kalvi' },
      { nameTa: 'சுற்றுச்சூழல்', nameEn: 'Environment', slug: 'sutruchoozhal' },
      { nameTa: 'நலவாழ்வு', nameEn: 'Wellbeing', slug: 'nalavaazhvu' },
      { nameTa: 'பொருளாதாரம்', nameEn: 'Economy', slug: 'porulaathaaram' },
      { nameTa: 'சமகாலப் போக்குகள்', nameEn: 'Current Affairs', slug: 'samakaala-pokkugal' },
    ],
  },
]

export const SEED_USERS = [
  {
    name: 'நிர்மல் குமார் (நிர்வாகி - மாதிரி)',
    emailEnv: 'SEED_ADMIN_EMAIL',
    passwordEnv: 'SEED_ADMIN_PASSWORD',
    defaultEmail: 'admin@madhuram.media',
    defaultPassword: 'ChangeMeAdmin!2026',
    role: 'admin' as const,
  },
  {
    name: 'அருள்மொழி (ஆசிரியர் - மாதிரி)',
    emailEnv: 'SEED_EDITOR1_EMAIL',
    passwordEnv: 'SEED_EDITOR1_PASSWORD',
    defaultEmail: 'editor1@madhuram.media',
    defaultPassword: 'ChangeMeEditor1!2026',
    role: 'editor' as const,
  },
  {
    name: 'கார்த்திகேயன் (துணை ஆசிரியர் - மாதிரி)',
    emailEnv: 'SEED_EDITOR2_EMAIL',
    passwordEnv: 'SEED_EDITOR2_PASSWORD',
    defaultEmail: 'editor2@madhuram.media',
    defaultPassword: 'ChangeMeEditor2!2026',
    role: 'editor' as const,
  },
  {
    name: 'மலர்விழி (எழுத்தாளர் - மாதிரி)',
    emailEnv: 'SEED_AUTHOR1_EMAIL',
    passwordEnv: 'SEED_AUTHOR1_PASSWORD',
    defaultEmail: 'author1@madhuram.media',
    defaultPassword: 'ChangeMeAuthor1!2026',
    role: 'author' as const,
  },
  {
    name: 'செந்தில்நாதன் (எழுத்தாளர் - மாதிரி)',
    emailEnv: 'SEED_AUTHOR2_EMAIL',
    passwordEnv: 'SEED_AUTHOR2_PASSWORD',
    defaultEmail: 'author2@madhuram.media',
    defaultPassword: 'ChangeMeAuthor2!2026',
    role: 'author' as const,
  },
]

export const SEED_AUTHORS = [
  {
    nameTa: 'மலர்விழி சுந்தரம்',
    nameEn: 'Malarvizhi Sundaram',
    slug: 'malarvizhi-sundaram',
    roleTitleTa: 'இலக்கிய மற்றும் பண்பாட்டு எழுத்தாளர் (மாதிரி)',
    roleTitleEn: 'Literature & Culture Writer (Sample)',
    bioTa: 'சங்க இலக்கியம், நவீன தமிழ்ச் சிறுகதைகள் மற்றும் பெண்களின் எழுத்துலகம் குறித்துத் தொடர்ந்து எழுதி வருகிறார்.',
    bioEn: 'Writes regularly on Sangam literature, modern Tamil short fiction, and cultural history.',
  },
  {
    nameTa: 'செந்தில்நாதன் க.',
    nameEn: 'Senthilnathan K.',
    slug: 'senthilnathan-k',
    roleTitleTa: 'திரைப்பட மற்றும் இசை விமர்சகர் (மாதிரி)',
    roleTitleEn: 'Film & Music Critic (Sample)',
    bioTa: 'தமிழ் மற்றும் உலக சினிமாவின் காட்சிமொழி, திரை இசை மரபு ஆகியவற்றை ஆராயும் கட்டுரைகளை எழுதி வருகிறார்.',
    bioEn: 'Explores visual storytelling in Tamil and world cinema alongside classical film scoring traditions.',
  },
  {
    nameTa: 'அருள்மொழி தியாகராஜன்',
    nameEn: 'Arulmozhi Thiagarajan',
    slug: 'arulmozhi-thiagarajan',
    roleTitleTa: 'மூத்த ஆசிரியர் (மாதிரி)',
    roleTitleEn: 'Senior Editor (Sample)',
    bioTa: 'சமூக மாற்றம், சுற்றுச்சூழல் மற்றும் மரபுக் கல்வி குறித்து இருபது ஆண்டுகாலப் பத்திரிகை அனுபவம் கொண்டவர்.',
    bioEn: 'Twenty years in journalism covering education, ecology, and community resilience.',
  },
]

export const SEED_SERIES = [
  {
    titleTa: 'நம் காலத்துத் தமிழ் எழுத்து',
    titleEn: 'Tamil Writing of Our Time',
    slug: 'nam-kaalathu-tamil-ezhuthu',
    descriptionTa: 'இன்றைய தமிழ் இலக்கியத்தில் நிகழும் புதிய வடிவங்கள், மொழிபெயர்ப்புகள் மற்றும் வாசிப்புப் பழக்கங்கள் குறித்த சிறப்புத் தொடர்.',
    descriptionEn: 'A special series examining new forms, translations, and reading culture in contemporary Tamil literature.',
    isFeatured: true,
    sortOrder: 1,
  },
  {
    titleTa: 'காவிரி கரையின் கதைகள்',
    titleEn: 'Stories Along the Cauvery',
    slug: 'cauvery-karaiyin-kathaigal',
    descriptionTa: 'டெல்டா மாவட்டங்களின் நீர் மேலாண்மை, கோயில் கலை மற்றும் விவசாயிகளின் வாழ்வியலைப் பதிவு செய்யும் தொடர்.',
    descriptionEn: 'Chronicles of water heritage, temple craft, and agrarian life across the Cauvery delta.',
    isFeatured: true,
    sortOrder: 2,
  },
]

export const SEED_PRONUNCIATION_RULES = [
  { term: 'தி.மு.க', replacement: 'தி மு க', notes: 'சுருக்கப் பெயர் இடைவெளியுடன்' },
  { term: 'அ.தி.மு.க', replacement: 'அ தி மு க', notes: 'சுருக்கப் பெயர் இடைவெளியுடன்' },
  { term: 'கி.பி.', replacement: 'கிறிஸ்துவுக்குப் பின்', notes: 'ஆண்டுக் குறிப்பு' },
  { term: 'கி.மு.', replacement: 'கிறிஸ்துவுக்கு முன்', notes: 'ஆண்டுக் குறிப்பு' },
  { term: 'AI', replacement: 'ஏ ஐ', notes: 'ஆங்கிலச் சுருக்கம்' },
]

export function makeLexicalParagraphs(paragraphs: string[]) {
  return {
    root: {
      type: 'root',
      format: '' as const,
      indent: 0,
      version: 1,
      direction: 'ltr' as const,
      children: paragraphs.map((text) => ({
        type: 'paragraph',
        format: '' as const,
        indent: 0,
        version: 1,
        direction: 'ltr' as const,
        textFormat: 0,
        children: [
          {
            type: 'text',
            detail: 0,
            format: 0,
            mode: 'normal',
            style: '',
            text: text.normalize('NFC'),
            version: 1,
          },
        ],
      })),
    },
  }
}

export interface SeedArticle {
  slug: string
  categorySlug: string
  subcategorySlug: string
  seriesSlug?: string
  authorSlug: string
  type: 'news' | 'feature' | 'interview' | 'review'
  headlineTa: string
  subheadlineTa: string
  bodyTa: string[]
  headlineEn?: string
  subheadlineEn?: string
  bodyEn?: string[]
  daysAgo: number
}

export const SEED_ARTICLES: SeedArticle[] = [
  {
    slug: 'sangam-ilakkiyam-vasippu-puthiya-parvai',
    categorySlug: 'tamil',
    subcategorySlug: 'ilakkiyam',
    seriesSlug: 'nam-kaalathu-tamil-ezhuthu',
    authorSlug: 'malarvizhi-sundaram',
    type: 'feature',
    daysAgo: 0,
    headlineTa: 'சங்க இலக்கியத்தை இன்று மீண்டும் வாசிக்க வேண்டிய அவசியம் என்ன? ஓர் அமைதியான உரையாடல்',
    subheadlineTa: 'திணைப் பாகுபாடு வெறும் நிலவியல் மட்டும் அல்ல; அது மனித மனதின் நுட்பமான உணர்வு வரைபடம் என்பதை இன்றைய வாசகர்கள் எவ்வாறு கண்டறிகிறார்கள்.',
    bodyTa: [
      'மாதிரிக் கட்டுரை: விரைந்து செல்லும் டிஜிட்டல் காலத்தில், இரண்டாயிரம் ஆண்டுகளுக்கு முந்தைய ஒரு குறுந்தொகைப் பாடல் நமக்கு எதைச் சொல்லக்கூடும்? சத்தமின்றித் தங்கிப் பார்க்கும்போதுதான் அந்தப் பாடல்களின் துல்லியமும் கருணையும் வெளிப்படுகின்றன.',
      'குறிஞ்சி, முல்லை, மருதம், நெய்தல், பாலை ஆகிய ஐந்திணைகளும் வெறும் இயற்கைப் பின்னணிகள் அல்ல. அவை ஒரு காதலனின் தயக்கம், ஒரு தாயின் அமைதியான காத்திருப்பு, ஒரு தோழியின் நயமான அறிவுரை ஆகியவற்றை மிகக் குறைந்த சொற்களில் பதிவு செய்கின்றன.',
      'இன்று இளம் வாசகர்கள் சங்கப் பாடல்களைப் பாடத்திட்டமாக அல்லாமல், வாழ்வனுபவப் பதிவுகளாக அணுகத் தொடங்கியுள்ளனர். சிறு சிறு வாசிப்புக் குழுக்கள், ஒலிப்பதிவுகள், நவீன மொழிபெயர்ப்புகள் ஆகியவை இந்தப் புதுப்பித்த வாசிப்பிற்குக் காரணமாக அமைகின்றன.',
    ],
    headlineEn: 'Why Reading Sangam Literature Matters Today: A Quiet Conversation',
    subheadlineEn: 'The five landscapes (tinai) are not merely geography; they are an intimate map of human emotion.',
    bodyEn: [
      'Sample article: In an age of constant scrolling, what can a two-thousand-year-old Kurunthogai verse still offer us? Only when we pause does the precision and tenderness of those short poems come into focus.',
      'Kurinji, Mullai, Marutham, Neithal, and Paalai were never just decorative backdrops. They hold hesitation, endurance, humour, and quiet companionship in astonishingly few words.',
      'Younger readers are increasingly discovering these poems outside exam syllabi through intimate reading circles, audio essays, and contemporary translations.',
    ],
  },
  {
    slug: 'cauvery-neer-marabu-ninaivugal',
    categorySlug: 'samugam',
    subcategorySlug: 'sutruchoozhal',
    seriesSlug: 'cauvery-karaiyin-kathaigal',
    authorSlug: 'arulmozhi-thiagarajan',
    type: 'feature',
    daysAgo: 1,
    headlineTa: 'காவிரி கரையின் வாய்க்கால்களும் ஊரின் கூட்டுப் பொறுப்பும்: ஒரு களப்பயணக் குறிப்பு',
    subheadlineTa: 'குடிமராமத்து மரபிலிருந்து இன்றைய நீர்நிலை மீட்பு முயற்சிகள் வரை கிராமப்புறச் சமூகங்கள் கற்றுக்கொள்ளும் பாடங்கள்.',
    bodyTa: [
      'மாதிரிக் கட்டுரை: ஒவ்வொரு ஆண்டும் வடகிழக்குப் பருவமழை தொடங்கும் முன்பே, தஞ்சை மற்றும் திருவாரூர் மாவட்டங்களில் பல ஊராட்சிகள் வாய்க்கால்களைத் தூர்வாருவதைக் கூட்டுச் செயலாக மேற்கொள்கின்றன.',
      'அரசுத் திட்டங்களுடன் ஊரின் இளைஞர்களும் மூத்த விவசாயிகளும் இணைந்து செயல்படும்போது, நீர் வழித்தடங்கள் வெறும் கால்வாய்களாக இல்லாமல் சமூகப் பிணைப்பின் சின்னமாக மாறுகின்றன.',
      'காலநிலை மாற்றம் தீவிரமடைந்து வரும் இக்காலத்தில், பழைய மரபு அறிவையும் நவீன நீர் அளவீட்டு நுட்பங்களையும் இணைப்பதே நீடித்த தீர்வாக அமையும்.',
    ],
    headlineEn: 'Cauvery Canals and Collective Stewardship: Field Notes from the Delta',
    subheadlineEn: 'Lessons from traditional kudimaramathu practices for modern wetland restoration.',
    bodyEn: [
      'Sample article: Ahead of the northeast monsoon, several villages across the delta still treat canal desilting as a shared civic ritual.',
      'When public funding meets community participation, waterways remain more than infrastructure—they stay living proof of shared responsibility.',
    ],
  },
  {
    slug: 'tamil-cinema-kaatchi-mozhi-parinamam',
    categorySlug: 'cinema',
    subcategorySlug: 'vimarsanangal',
    authorSlug: 'senthilnathan-k',
    type: 'review',
    daysAgo: 2,
    headlineTa: 'மௌனமே உரையாடலாக மாறும் தருணங்கள்: இன்றைய தமிழ் சினிமாவின் காட்சிமொழி விமர்சனம்',
    subheadlineTa: 'வழக்கமான வசனச் சுமையிலிருந்து விலகி, ஒளிப்பதிவும் பின்னணி இசையும் கதை சொல்லும் புதிய அலை திரைப்படங்கள்.',
    bodyTa: [
      'மாதிரிக் கட்டுரை: சமீபத்திய தமிழ் சுயாதீன மற்றும் வணிகத் திரைப்படங்களில், ஒரு கதாபாத்திரத்தின் அகச்சிக்கலை விளக்க நீண்ட வசனங்களுக்குப் பதிலாக நீண்ட ஒளிப்பதிவுக் காட்சிகளும் இயற்கை ஒலிகளும் பயன்படுத்தப்படுகின்றன.',
      'ஒரு ஜன்னலோர மழைத்துளி, சமையலறையில் அனையும் அடுப்பு, பேருந்து நிறுத்தத்தில் தாமதிக்கும் பார்வை — இவை அனைத்தும் பார்வையாளரின் கற்பனையோடு இணைந்து ஆழமான அனுபவத்தை உருவாக்குகின்றன.',
    ],
    headlineEn: 'When Silence Becomes Dialogue: Visual Storytelling in Recent Tamil Cinema',
    subheadlineEn: 'A look at how framing, ambient sound, and restraint are reshaping contemporary narratives.',
    bodyEn: [
      'Sample article: A growing number of recent Tamil films trust the frame instead of over-explaining emotion through dialogue.',
    ],
  },
  {
    slug: 'siddhar-paadalgalil-manitha-neyam',
    categorySlug: 'aanmeegam',
    subcategorySlug: 'siddhargal',
    authorSlug: 'arulmozhi-thiagarajan',
    type: 'feature',
    daysAgo: 3,
    headlineTa: 'சித்தர் பாடல்களில் எளிமையும் மனிதநேயமும்: காலத்தைக் கடந்த சிந்தனைகள்',
    subheadlineTa: 'வெளிப்புற ஆடம்பரங்களைத் தவிர்த்து, உள்மனத் தூய்மையையும் சக மனித அன்பையும் வலியுறுத்தும் சித்தர் மரபு.',
    bodyTa: [
      'மாதிரிக் கட்டுரை: தமிழ் சித்தர்களின் பாடல்கள் ஆன்மீகத் தேடலைக் கோயிலின் எல்லைக்குள் மட்டும் நிறுத்திவிடாமல், மனிதனின் அன்றாட நேர்மையிலும் கருணையிலும் தேடச் சொல்கின்றன.',
      'திருமூலர் தொடங்கி கடுவெளிச் சித்தர் வரை, எளிய உவமைகள் மூலம் ஆழமான தத்துவ உண்மைகளைப் பாமர மக்களுக்கும் கொண்டு சேர்த்த பெருமை இந்த மரபிற்கு உண்டு.',
    ],
  },
  {
    slug: 'thirai-isai-sirappu-nerkaanal',
    categorySlug: 'cinema',
    subcategorySlug: 'nerkaanangal',
    authorSlug: 'senthilnathan-k',
    type: 'interview',
    daysAgo: 4,
    headlineTa: '“நல்ல இசை என்பது காட்சியை விளக்குவதல்ல, அதன் ஆன்மாவைத் திறப்பது” — இசை ஆய்வாளர் நேர்காணல்',
    subheadlineTa: 'நாட்டுப்புற இசைக் கருவிகளும் மேற்கத்திய ஒலிவடிவங்களும் இணையும் புள்ளியில் நிகழும் கலைப் பரிமாற்றம் குறித்து.',
    bodyTa: [
      'மாதிரிக் கட்டுரை: “ஒரு படத்தின் மிகச் சிறந்த பின்னணி இசையை நாம் தனித்துக் கவனிக்க மாட்டோம்; அது கதையின் சுவாசமாகவே மாறிவிடும்,” என்கிறார் இசை ஆய்வாளர் (மாதிரி நேர்காணல்).',
      'பறையின் தாள ஒலியையும் செல்லோவின் நாதத்தையும் இணைத்துப் பார்க்கும் போது, மனித உணர்வுகளுக்கு மொழி எல்லைகள் இல்லை என்பது மீண்டும் உறுதியாகிறது.',
    ],
  },
  {
    slug: 'pazham-chennai-noolagangal-seithi',
    categorySlug: 'tamil',
    subcategorySlug: 'puthagangal',
    authorSlug: 'malarvizhi-sundaram',
    type: 'news',
    daysAgo: 0,
    headlineTa: 'சென்னையில் உள்ள பழமையான நூலகங்களின் அரிய தமிழ் இதழ்கள் மின்னணு ஆவணமாக்கல் பணி தீவிரம்',
    subheadlineTa: 'நூறாண்டுகளுக்கு முந்தைய பத்திரிகைகளையும் சிற்றிதழ்களையும் பாதுகாக்கும் கூட்டு முயற்சி.',
    bodyTa: [
      'மாதிரிக் கட்டுரை: இருபதாம் நூற்றாண்டின் தொடக்கத்தில் வெளிவந்த அரிய தமிழ் வார இதழ்கள், இலக்கியச் சிற்றிதழ்கள் மற்றும் பதிப்புகள் உயர்தர ஸ்கேனிங் மூலம் மின்னணு ஆவணங்களாகப் பாதுகாக்கப்பட்டு வருகின்றன.',
      'ஆய்வாளர்களுக்கும் பொது வாசகர்களுக்கும் இந்த ஆவணங்கள் எளிதில் அணுகக் கூடிய வகையில் கட்டமைக்கப்பட்டு வருகின்றன.',
    ],
    headlineEn: 'Digitisation of Rare Century-Old Tamil Periodicals Gains Pace in Chennai',
    subheadlineEn: 'Archival teams work to preserve early magazines and little journals for public research.',
    bodyEn: [
      'Sample news: Libraries and archival volunteers in Chennai are accelerating high-resolution scanning of early twentieth-century Tamil magazines and literary journals.',
    ],
  },
  {
    slug: 'aramba-kalviyil-thai-mozhi-mukkiyathuvam',
    categorySlug: 'samugam',
    subcategorySlug: 'kalvi',
    authorSlug: 'arulmozhi-thiagarajan',
    type: 'news',
    daysAgo: 1,
    headlineTa: 'தொடக்கக் கல்வியில் தாய்மொழி வழிப் புரிதல்: புதிய ஆய்வு முடிவுகள் கூறுவது என்ன?',
    subheadlineTa: 'அடிப்படைக் கணிதமும் அறிவியல் சிந்தனையும் தாய்மொழியில் வேரூன்றும்போது மாணவர்களின் தன்னம்பிக்கை உயர்கிறது.',
    bodyTa: [
      'மாதிரிக் கட்டுரை: தொடக்க வகுப்புகளில் குழந்தைகளின் சிந்தனைத் திறன் தாய்மொழி வழியாக வளரும்போது, கேள்வி கேட்கும் பழக்கமும் வாசிப்பு ஆர்வமும் இயல்பாகவே அதிகரிக்கின்றன எனப் புதிய கல்வி ஆய்வுகள் தெரிவிக்கின்றன.',
    ],
  },
  {
    slug: 'thanjai-periya-koyil-sirpa-azhagu',
    categorySlug: 'aanmeegam',
    subcategorySlug: 'koyilgal',
    authorSlug: 'malarvizhi-sundaram',
    type: 'feature',
    daysAgo: 5,
    headlineTa: 'தஞ்சைக் கோயிலின் கற்சிற்பங்களில் ஒளிந்திருக்கும் நுட்பமான இசை மற்றும் நடன அசைவுகள்',
    subheadlineTa: 'காலையில் தொடங்கி மாலை வரை சூரிய ஒளி மாறும் கோணங்களில் உயிர் பெறும் சோழர்காலக் கலைப் படைப்புகள்.',
    bodyTa: [
      'மாதிரிக் கட்டுரை: தஞ்சாவூர் பெருவுடையார் கோயிலின் சுவர்களை அமைதியான மனதுடன் சுற்றி வந்தால், ஒவ்வொரு சிற்பமும் ஒரு நிறுத்தப்பட்ட நடன முத்திரையைப் போலத் தோன்றும்.',
      'சோழர்காலச் சிற்பிகளின் அளவியல் நுட்பமும் கல் தேர்வும் இன்றைய கட்டடக்கலை மாணவர்களையும் வியக்க வைக்கின்றன.',
    ],
  },
]
