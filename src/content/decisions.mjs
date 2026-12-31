// The captions describe visible behaviour. The prompts are proposed tests, not research results.
export function decisions(id, t, catalogue) {
  if (id === 'hareer') {
    const [shop, salon, specialist] = catalogue.hareer.map((g) => g.shots)
    return {
      date: t('Mar 2026 – Present', 'آذار 2026 – الآن'),
      summary: t(
        'I designed a single checkout for orders from multiple stores and a way to choose a stylist by her work.',
        'صمّمتُ مسار دفع واحدًا لمشتريات من عدّة متاجر، وأتحتُ اختيار مختصّة الصالون من صور أعمالها.',
      ),
      chapters: [
        t('Multi-store checkout', 'الشراء من عدّة متاجر'),
        t('Choosing a specialist', 'اختيار المختصّة'),
        t('Where the cart belongs', 'موضع السلّة والحركة'),
        t('V2 to V3 · Stores', 'المتاجر من V2 إلى V3'),
        t('A/B testing dashboard', 'لوحة اختبارات A/B'),
      ],
      persona: t('Shopping', 'التسوّق'),
      question: t(
        'Two stores. Will I pay for delivery twice?',
        'طلب من متجرين. هل أدفع التوصيل مرتين؟',
      ),
      problem: t(
        'Blush from one store, perfume from another. Two subtotals made a single delivery fee easy to misread.',
        'أحمر خدود من متجر وعطر من آخر. مع ظهور مجموعين، قد تبدو أجور التوصيل وكأنها تُحسب مرتين.',
      ),
      choice: t(
        'I grouped items by store and put delivery next to the final total. One fee covers up to three stores.',
        'جمعتُ مشتريات كل متجر على حدة، ووضعتُ أجور التوصيل بجانب الإجمالي. أجور واحدة تشمل حتى ثلاثة متاجر.',
      ),
      title: t('From shade to checkout', 'من اختيار اللون إلى الدفع'),
      screens: [
        [
          shop[1],
          t('Keep the search in place', 'الاحتفاظ بنتائج البحث'),
          t(
            'I put shade selection in quick view. Closing it returns the shopper to the product she was comparing.',
            'وضعتُ درجات اللون في العرض السريع. عند إغلاقه تعود المتسوّقة إلى المنتج نفسه ضمن النتائج.',
          ),
        ],
        [
          ['checkout/cart.html', 'Cart by store', 'السلّة حسب المتجر'],
          t('Show who sells what', 'توضيح حصّة كل متجر'),
          t(
            'Each store has a subtotal. I placed the delivery rule above the groups so it applies to the entire cart.',
            'لكل متجر مجموع فرعي. وضعتُ قاعدة التوصيل أعلى المجموعات لتشمل السلّة بأكملها.',
          ),
        ],
        [
          ['checkout/payment.html', 'Delivery and final total', 'التوصيل والمبلغ النهائي'],
          t('Keep one amount due', 'إجمالي واحد للدفع'),
          t(
            'I placed the full amount beside the pay button, delivery included.',
            'وضعتُ المبلغ الكامل بجانب زر الدفع، شاملًا التوصيل.',
          ),
        ],
      ],
      second: {
        persona: t('Salon booking', 'حجز الصالونات'),
        question: t('Whose work am I booking?', 'من ستقدّم لي الخدمة؟'),
        problem: t(
          'A salon can have great reviews. But who’s actually doing your hair?',
          'تقييم الصالون ممتاز، لكن كيف تختارين من ستصفّف شعركِ؟',
        ),
        steps: [
          [
            salon[1],
            t('Choose a service', 'اختيار الخدمة'),
            t(
              'I kept selected services and their combined price visible while the client browses other options.',
              'أبقيتُ عدد الخدمات المختارة ومجموع أسعارها ظاهرين أثناء تصفّح الخيارات الأخرى.',
            ),
          ],
          [
            specialist[0],
            t('Meet the specialist', 'التعرّف إلى المختصّة'),
            t(
              'I grouped the specialist’s services with their prices in her profile so a client can check what she offers.',
              'جمعتُ خدمات المختصّة وأسعارها في ملفها لتعرف الزبونة ما تقدّمه قبل المتابعة.',
            ),
          ],
          [
            specialist[1],
            t('Check previous work', 'مراجعة أعمالها'),
            t(
              'Work samples and a breakdown of ratings sit together, with booking still within reach.',
              'وضعتُ صور الأعمال وتوزيع التقييمات في مكان واحد وأبقيتُ زر الحجز في المتناول.',
            ),
          ],
        ],
      },
      result: t(
        'Shoppers can see who supplies each item and what they’ll pay in total. Salon clients can check a specialist’s work before booking.',
        'ترى المتسوّقة البائع لكل منتج والإجمالي للطلب كله. وفي الصالون، تتصفّح أعمال المختصّة قبل الحجز.',
      ),
      check: t(
        'I’d ask a shopper to add an item from a second store. How much does she expect to pay for delivery?',
        'سأطلب من متسوّقة إضافة منتج من متجر آخر. كم تتوقّع أن تدفع للتوصيل؟',
      ),
    }
  }
  if (id !== 'baity') return null
  const [farm, owner, complexes] = catalogue.baity.map((g) => g.shots)
  return {
    date: t('Jan 2025 – Mar 2026', 'كانون الثاني 2025 – آذار 2026'),
    summary: t(
      'I designed how families compare farms, request a stay and see when it’s confirmed.',
      'صمّمتُ للعائلات رحلة تبدأ بمقارنة المزارع وتنتهي بمعرفة متى أصبح الحجز مؤكّدًا.',
    ),
    chapters: [
      t('Farm booking', 'حجز المزارع'),
      t('Listing redesign', 'إعادة تصميم النشر'),
      t('Residential complexes', 'المجمّعات السكنية'),
    ],
    persona: t('For families', 'للعائلة'),
    question: t('Which farm fits the weekend?', 'أيّ مزرعة تناسب عطلة العائلة؟'),
    problem: t(
      'Comparing three farms shouldn’t mean opening three listings just to check the price.',
      'هل عليك فتح ثلاثة إعلانات لتقارن أسعار ثلاث مزارع؟',
    ),
    choice: t(
      'I kept the photo big and put price, location and facilities in the same spot on every card.',
      'أبقيتُ الصورة كبيرة وثبّتُ مكان السعر والموقع والمرافق لتسهل المقارنة من النتائج.',
    ),
    title: t('From search to a confirmed stay', 'من البحث إلى تأكيد الحجز'),
    screens: [
      [
        farm[0],
        t('Compare at a glance', 'مقارنة المزارع'),
        t(
          'Location, facilities and starting price appear in the same places on each card.',
          'يظهر الموقع والمرافق والسعر الابتدائي في أماكن ثابتة على كل بطاقة.',
        ),
      ],
      [
        farm[2],
        t('Request sent', 'بانتظار الردّ'),
        t(
          'I gave pending requests their own tab and a written status. Sending a request still leaves a decision with the owner.',
          'خصّصتُ تبويبًا للطلبات المعلّقة وكتبتُ حالة كل طلب بوضوح. ما زال الحجز بانتظار موافقة المالك.',
        ),
      ],
      [
        farm[3],
        t('Stay confirmed', 'تأكيد الحجز'),
        t(
          'Confirmed stays have a separate tab. Dates, price and a way to reach the owner remain in the same order.',
          'للحجوزات المؤكّدة تبويب مستقل. حافظتُ على ترتيب التواريخ والسعر وطريقة التواصل مع المالك.',
        ),
      ],
    ],
    second: {
      persona: t('For owners', 'للمالك'),
      question: t('What goes into a listing?', 'كيف أُعدّ إعلان عقاري؟'),
      problem: t(
        'Try the five steps I redesigned. Start with the property type or jump straight to photos.',
        'جرّب الخطوات الخمس التي أعدتُ تصميمها. ابدأ بنوع العقار أو انتقل مباشرة إلى الصور.',
      ),
      steps: [
        [
          owner[0],
          t('Type and purpose', 'النوع والغرض'),
          t(
            'I start with the property type and whether it is for sale or rent. These choices give the price a clear meaning later.',
            'أبدأ بنوع العقار والغرض من الإعلان، للبيع أو للإيجار، حتى يتّضح المقصود بالسعر لاحقًا.',
          ),
        ],
        [
          owner[1],
          t('Address on the map', 'العنوان على الخريطة'),
          t(
            'I keep the pin and written address together so the owner can compare them before continuing.',
            'جمعتُ نقطة الخريطة والعنوان المكتوب في شاشة واحدة لمراجعتهما معًا.',
          ),
        ],
        [
          owner[2],
          t('Rooms and amenities', 'الغرف والمرافق'),
          t(
            'Room counts and available facilities stay in one step. The owner can select several features without repeating the address.',
            'جمعتُ أعداد الغرف والمرافق في خطوة واحدة ليحدّد المالك أكثر من ميزة للعقار.',
          ),
        ],
        [
          owner[3],
          t('Area and price', 'المساحة والسعر'),
          t(
            'I placed area, price, currency and payment options together so the owner can check what the amount refers to.',
            'وضعتُ المساحة والسعر والعملة وطريقة الدفع معًا لمراجعة المبلغ وما يشمله.',
          ),
        ],
        [
          owner[5],
          t('Photos and video', 'الصور والفيديو'),
          t(
            'Owners choose a cover photo and can add a video. This is the media step. Next continues the listing process.',
            'يختار المالك صورة رئيسية ويمكنه إضافة فيديو. هنا تنتهي معاينة إعداد المحتوى، ويكمل زر «التالي» مسار النشر.',
          ),
        ],
      ],
    },
    complex: complexes[0],
    result: t(
      'Families can tell a pending request from a confirmed stay. Owners can check the map pin alongside the address.',
      'تُميّز العائلة الطلب المعلّق من الحجز المؤكّد، ويُراجع المالك الموقع إلى جانب العنوان المكتوب.',
    ),
    check: t(
      'After a request, I’d ask families if the stay is confirmed and who needs to act next. I’d also ask owners to correct the address from the photo step.',
      'بعد إرسال الطلب، سأسأل العائلة إن كان الحجز مؤكّدًا ومَن عليه الردّ. وسأطلب من المالك تعديل العنوان أثناء إضافة الصور.',
    ),
  }
}
