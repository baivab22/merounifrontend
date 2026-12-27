// Helpers for navigating the nested MATERIAL category hierarchy.
// Every node comes from `/materials?type=MATERIAL` and has:
// { id, title, parent_id, subcategories: [], materials: [], materials_count }

export const countResources = (node) => {
  if (!node) return 0
  const own = node.materials?.length || node.materials_count || 0
  const children = (node.subcategories || []).reduce(
    (sum, child) => sum + countResources(child),
    0
  )
  return own + children
}

export const findCategoryNode = (nodes, id) => {
  const target = String(id)
  for (const node of nodes || []) {
    if (String(node.id) === target) return node
    const match = findCategoryNode(node.subcategories, target)
    if (match) return match
  }
  return null
}

// Returns the ancestor chain including the node itself:
// [{ id, title }, ..., { id, title }]
export const findCategoryPath = (nodes, id, trail = []) => {
  const target = String(id)
  for (const node of nodes || []) {
    const nextTrail = [...trail, { id: node.id, title: node.title }]
    if (String(node.id) === target) return nextTrail
    const match = findCategoryPath(node.subcategories, target, nextTrail)
    if (match) return match
  }
  return null
}

export const tabQuery = (tab) => (tab === 'premium' ? '?tab=premium' : '')

export const categoryHref = (id, tab = 'free') =>
  `/materials/category/${id}${tabQuery(tab)}`
