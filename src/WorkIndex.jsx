import { cases } from './content/cases.mjs'
import { projectsFor } from './content/work.mjs'
import { useVisitState } from './Visit'
import { useSite, Icon } from './ui'
import { Cover, CaseLink } from './Covers'

export default function WorkIndex() {
  const { label, t } = useSite()
  const [savedFilter, setFilter] = useVisitState('filter', 'All'),
    [list, setList] = useVisitState('list', false)
  const projects = cases(t)
  const types = [
    ['All', t('All work', 'الكل')],
    ['apps', t('Mobile apps', 'تطبيقات')],
    ['sites', t('Websites', 'مواقع')],
    ['dashboards', t('Dashboards', 'لوحات تحكّم')],
  ]
  const filter = types.some(([key]) => key === savedFilter) ? savedFilter : 'All'
  const items = projectsFor(filter)
  const groups =
    filter === 'All'
      ? [
          { title: t('Featured projects', 'أبرز المشاريع'), ids: items.slice(0, 2) },
          { title: t('More projects', 'مشاريع أخرى'), ids: items.slice(2) },
        ]
      : [{ ids: items }]
  return (
    <>
      <header className="workHeading contained">
        <div className="workTitle">
          <h1>{t('Selected work', 'أعمال مختارة')}</h1>
          <div className="layoutSwitch" role="group" aria-label={t('View as', 'طريقة العرض')}>
            {[true, false].map((v) => {
              const title = v ? t('List view', 'عرض القائمة') : t('Grid view', 'عرض شبكي')
              return (
                <button
                  key={String(v)}
                  className="modeBtn layoutBtn"
                  aria-pressed={v === list}
                  aria-label={title}
                  title={title}
                  onClick={() => setList(v)}
                >
                  <Icon name={v ? 'list' : 'grid'} sz={21} />
                </button>
              )
            })}
          </div>
        </div>
        <div className="filterBar">
          <div
            className="choices"
            role="group"
            aria-label={t('Filter by platform', 'تصفية بحسب المنصّة')}
          >
            {types.map(([id, title]) => (
              <button
                key={id}
                aria-pressed={filter === id}
                aria-controls="work-results"
                onClick={() => setFilter(id)}
              >
                {title}
              </button>
            ))}
          </div>
          <span className="resultCount" role="status" aria-atomic="true">
            {t(
              items.length + (items.length === 1 ? ' project' : ' projects'),
              items.length === 2
                ? 'مشروعان'
                : items.length === 1
                  ? 'مشروع واحد'
                  : items.length + (items.length > 10 ? ' مشروعًا' : ' مشاريع'),
            )}
          </span>
        </div>
      </header>
      <section className="contained projectsPage" id="work-results">
        {groups.map(({ title, ids }, index) => (
          <div key={filter + index} className="projectGroup">
            {title && <h2>{title}</h2>}
            <div className={'workList ' + (list ? 'rows' : 'tiles')} key={filter + list}>
              {ids.map((id, i) => {
                return (
                  <CaseLink
                    key={id}
                    id={id}
                    mode={list ? 'row' : 'tile'}
                    priority={index === 0 && i < 2}
                  >
                    {list && <Cover id={id} />}
                    <strong>{label('work/' + id)}</strong>
                    <span>{projects[id][0]}</span>
                    <Icon name="arrow" sz={25} />
                  </CaseLink>
                )
              })}
            </div>
          </div>
        ))}
      </section>
    </>
  )
}
