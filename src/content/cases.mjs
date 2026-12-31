// Shared by the project index and individual case studies.
export function cases(t) {
  const freelance = 'Freelance'
  return {
    testing: [
      t('A/B design preferences · Interactive demo', 'تفضيلات التصميم A/B · تجربة تفاعلية'),
      'Hareer',
    ],
    hareer: [t('Shopping, booking, systems & motion', 'التسوّق والحجز ونظام التصميم والحركة'), 'Hareer'],
    baity: [t('Farm stays & real estate', 'تأجير المزارع والعقار'), t('Baity', 'بيتي')],
    trend: [
      t('Laptop comparison · App & web', 'مقارنة الحواسيب · تطبيق وموقع'),
      freelance,
      t(
        'Which laptop fits the budget? I aligned specifications across models so shoppers could compare them, then check the total in their basket.',
        'أي حاسوب يناسب الميزانية؟ وحّدت ترتيب المواصفات لتسهيل مقارنة الأجهزة، ثم مراجعة المجموع في السلّة.',
      ),
    ],
    alnomoor: [
      t('Configuration, points & tracking', 'المواصفات والنقاط والتتبّع'),
      freelance,
      t(
        'I separated choosing a laptop configuration from comparing models, then connected checkout, loyalty points and order tracking.',
        'فصلت اختيار مواصفات الحاسوب عن مقارنة الأجهزة، وربطت مسار الدفع بنقاط الولاء وتتبّع الطلب.',
      ),
    ],
    pharmasale: [
      t('Pharmacy purchasing', 'مشتريات الصيدليات'),
      'Hub200 · ' + freelance,
      t(
        'A pharmacy buys medicine and a warehouse manages stock. I designed both sides of that order during three months of freelance work with Hub200.',
        'تشتري الصيدلية الدواء ويدير المذخر المخزون. صمّمت جانبَي الطلب ضمن عملي بنظام Freelance مع Hub200 لمدة ثلاثة أشهر.',
      ),
    ],
    ka: [
      t('Residential management dashboard', 'لوحة إدارة المجمّعات السكنية'),
      t('Alkawkab Aldori', 'الكوكب الدري'),
      t(
        'I designed an Arabic dashboard at Alkawkab Aldori for staff managing residential complexes. Reception logs visits, sales teams check apartment availability and managers track reservations and contract payments.',
        'صمّمتُ لوحة تحكّم عربية لإدارة المجمّعات السكنية في الكوكب الدري. يسجّل موظّف الاستقبال الزيارات، ويتحقّق فريق المبيعات من الشقق المتاحة، وتتابع الإدارة الحجوزات ودفعات العقود.',
      ),
    ],
    khan: [
      t('Guest feedback & website', 'تقييم الزيارة والموقع'),
      'MEM Group · ' + freelance,
      t(
        'I worked on two moments in a visit to Khan Mandi. Guests explore the restaurant online and can rate the experience on their phone after the meal.',
        'عملت على موقع خان مندي الذي يتصفّحه الضيف قبل الزيارة، وعلى استبيان يتيح له تقييم التجربة من هاتفه بعد الوجبة.',
      ),
    ],
    isnad: [
      t('Staff dashboard · RTL', 'لوحة موظفين بالعربية'),
      'MEM Group · ' + freelance,
      t(
        'I connected the activity overview to individual records in an Arabic staff dashboard, so a team member can follow a change back to its source.',
        'ربطت ملخّص النشاط بالسجلّات الفردية في لوحة تحكّم عربية، ليتمكّن الموظف من تتبّع كل تغيّر إلى مصدره.',
      ),
    ],
    darak: [
      t('Resident services', 'خدمات السكّان'),
      t('Alkawkab Aldori', 'الكوكب الدري'),
      t(
        'A returning visitor shouldn’t need a fresh form. I let residents reuse a previous visit, including the car details.',
        'عند تكرار الزيارة، يقدر الساكن إعادة استخدام بيانات الزائر وسيارته من السجلّ بدل تعبئة النموذج من جديد.',
      ),
    ],
    joder: [
      t('Education · Five page revisions', 'التعليم · تعديل خمس صفحات'),
      freelance,
      t(
        'I revised five pages of JODER, an Arabic education platform. My work covered finding teachers, reviewing tests and exploring subscriptions within the existing interface.',
        'عدّلت خمس صفحات ضمن واجهة جودير التعليمية القائمة. شمل عملي الوصول إلى المدرّسين ومراجعة الاختبارات وتصفّح الاشتراكات.',
      ),
    ],
    fitness: [
      t('Personal project · Logo & fitness app', 'مشروع شخصي · شعار وتطبيق لياقة'),
      t('Personal concept', 'مشروع شخصي'),
      t(
        'I drew the logo and designed the app for a personal fitness project. I wanted to find a gym, check my membership and scan in at the door.',
        'رسمت الشعار وصمّمت الواجهات لمشروع لياقة شخصي. أردت أن أجد قاعة قريبة، وأراجع اشتراكي، وأسجّل دخولي من هاتفي.',
      ),
    ],
  }
}
