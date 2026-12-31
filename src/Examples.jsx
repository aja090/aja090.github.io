import {useRef,useState} from 'react'
import {useSite,Img,Icon,Go} from './ui'

export function FieldKit({active}){
  const {t}=useSite()
  if(active===0) return <section className="systemExamples">
    <h3>{t('Type and spacing in context','الخط والمسافات في الواجهة')}</h3>
    <p>{t('I pair each label with the value it describes. Compare the same hierarchy in both reading directions.','أقرن كل تسمية بقيمتها. قارن ترتيب المعلومات نفسه باتجاهَي القراءة.')}</p>
    <div className="typePairs">
      {['en','ar'].map(lang=><div key={lang} lang={lang} dir={lang==='ar'?'rtl':'ltr'}>
        <small>{lang==='ar'?'العناية بالوجه':'Face care'}</small>
        <strong>{lang==='ar'?'بلاشر خوخي ناعم':'Peach blush'}</strong>
        <span>{lang==='ar'?'الدرجة الأولى':'Shade 01'}</span>
        <b>{lang==='ar'?'21,000 د.ع':'IQD 21,000'}</b>
      </div>)}
    </div>
    <div className="spaceLine">{[4,8,12,16,24,32].map(size=><span key={size} dir="ltr"><i style={{width:size}}/>{size}px</span>)}</div>
  </section>
  if(active===2) return <section className="systemExamples">
    <h3>{t('What the developer needs to know','ماذا يحتاج المطوّر عند التسليم؟')}</h3>
    <div className="ruleList">
      {[
        [t('Cart','السلّة'),t('Show feedback on press. Confirm the quantity when the item lands. With reduced motion, update immediately.','يستجيب الزر للضغط وتُحدَّث الكمية عند وصول المنتج. مع تقليل الحركة تتغيّر الكمية فورًا.')],
        [t('Quick view','العرض السريع'),t('Keep the results in place. Closing the sheet returns focus to the original product.','تبقى نتائج البحث في مكانها. عند إغلاق النافذة يعود التركيز إلى المنتج نفسه.')],
        [t('Empty results','نتائج فارغة'),t('If filters hide every match, keep the query and offer to clear the filters. A failed request gets a retry action.','إذا حجبت الفلاتر كل النتائج، نحتفظ بعبارة البحث ونتيح مسح الفلاتر. عند تعذّر التحميل نتيح إعادة المحاولة.')]
      ].map(([k,v])=><div key={k}><strong>{k}</strong><p>{v}</p></div>)}
    </div>
  </section>
  return <StateLab/>
}

function StateLab(){
  const {t}=useSite()
  const [state,pick]=useState(0), [shade,setShade]=useState(0),[added,save]=useState(null)
  const sheet=useRef(null)
  const names=[t('Product','المنتج'),t('Loading','التحميل'),t('Empty','فارغ'),t('Error','خطأ')]
  const feedback=[
    t('Open the product and select a shade in quick view. The results stay in place.','افتح العرض السريع واختر درجة اللون. تبقى النتائج في مكانها.'),
    t('Reserve room for the image, name and price before the response arrives.','نحجز مساحة الصورة والاسم والسعر قبل اكتمال التحميل.'),
    t('The filters ruled out every match. Clearing them keeps the original search.','حجبت الفلاتر النتائج. مسحها يعيد المنتجات ويحفظ عبارة البحث.'),
    t('A failed request needs a way to try again without losing the search.','عند فشل تحميل النتائج يمكن إعادة المحاولة دون فقدان عبارة البحث.')
  ]
  const colours=['#f8a38c','#dd795e','#bf635f']
  const product=t('Peach blush','بلاشر خوخي ناعم')
  return <section className="systemExamples stateLab">
    <div>
      <span className="eyebrow">{t('Interactive example','مثال تفاعلي')}</span>
      <h3>{t('From search to quick view','من البحث إلى العرض السريع')}</h3>
      <div className="switchNotes">{names.map((v,i)=><button data-quick="" key={i} onClick={()=>pick(i)} aria-pressed={state===i}>{v}</button>)}</div>
      <p aria-live="polite">{feedback[state]}</p>
      <Go to="process" className="textAction">{t('Try the search flow','جرّب مسار البحث')} <Icon name="arrow" sz={17}/></Go>
    </div>
    <div className="resultPhone">
      <div className="labQuery"><Icon name="search" sz={18}/>{t('Blush','بلاشر')}</div>
      {state===0 ? <div className="labProduct">
        <Img file="blush.png" preview="120px" alt={product}/><strong>{product}</strong><span>{t('IQD 21,000','21,000 د.ع')}</span>
        <button data-quick="" onClick={()=>sheet.current.showModal()}>{t('Quick view','عرض سريع')}</button>
        <small role="status">{added!==null && t('Added · Shade 0','تمّت الإضافة · الدرجة 0')}{added!==null && (added+1)}</small>
      </div> : state===1 ? <div className="waitingCard" aria-label={names[1]} role="status"><i/><i/><i/><i/></div> :
        <div className="labMessage">
          <Icon name={state===2?'search':'back'} sz={32}/>
          <strong>{state===2?t('No matches with these filters','لا نتائج بهذه الفلاتر'):t('Couldn’t load products','تعذّر تحميل المنتجات')}</strong>
          <button onClick={()=>pick(0)}>{state===2?t('Clear filters','مسح التصفية'):t('Try again','إعادة المحاولة')}</button>
        </div>}
    </div>
    <dialog ref={sheet} className="exampleSheet" aria-label={product} onClick={e=>{if(e.target===e.currentTarget)sheet.current.close()}}>
      <div><header><strong>{product}</strong><button onClick={()=>sheet.current.close()} aria-label={t('Close','إغلاق')}><Icon name="x"/></button></header>
      <Img file="blush.png" preview="120px" alt={product}/>
      <p>{t('Choose a shade','اختيار الدرجة')}</p>
      <div className="shades">{colours.map((c,i)=><button key={i} aria-pressed={shade===i} onClick={()=>setShade(i)}><i style={{background:c}}/>0{i+1}</button>)}</div>
      <button className="confirmShade" onClick={()=>{save(shade);sheet.current.close()}}>{t('Add to cart','أضف إلى السلّة')}</button></div>
    </dialog>
  </section>
}
