// A project can span more than one surface. The order also drives Next case.
export const surfaces = {
  hareer: ['apps', 'sites'],
  baity: ['apps', 'sites'],
  testing: ['dashboards'],
  khan: ['sites'],
  pharmasale: ['apps'],
  ka: ['dashboards'],
  fitness: ['apps'],
  trend: ['apps', 'sites'],
  alnomoor: ['apps', 'sites'],
  darak: ['apps'],
  joder: ['apps'],
  isnad: ['dashboards'],
}

export const workOrder = Object.keys(surfaces)

export function projectsFor(surface) {
  return workOrder.filter(id => surface === 'All' || surfaces[id].includes(surface))
}

export function projectMark(route) {
  const id = route?.split('/')[1]
  return route === 'work/' + id && workOrder.includes(id) ? 'marks/' + (id === 'testing' ? 'hareer' : id) + '.webp' : null
}
