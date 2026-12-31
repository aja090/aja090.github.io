import { Img, useSite } from './ui'

export default function Portrait() {
  const { t } = useSite()
  return (
    <Img
      className="portrait"
      file="studio/portrait.png"
      alt={t('Aseel Alsalmasi in a black suit', 'أصيل السلماسي ببدلة سوداء')}
      loading="eager"
      fetchPriority="high"
    />
  )
}
