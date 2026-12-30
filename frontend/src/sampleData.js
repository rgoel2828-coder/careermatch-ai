export const job = 'Junior Cloud Engineer'

// credit: 1 = match, 0.5 = partial, 0 = missing
export const categories = [
  { name: 'Required skills', weight: 50, items: [['AWS', 1], ['Python', 1], ['Linux', 1], ['Terraform', 0.5], ['Docker', 0]] },
  { name: 'Preferred skills', weight: 10, items: [['CI/CD', 1], ['Kubernetes', 0]] },
  { name: 'Experience', weight: 20, items: [['1 of 2 years', 0.5]] },
  { name: 'Education', weight: 10, items: [['B.Tech in Computer Science', 1]] },
  { name: 'Certifications', weight: 10, items: [['AWS Cloud Practitioner', 1]] },
]

export const points = (c) => (c.weight * c.items.reduce((sum, [, v]) => sum + v, 0)) / c.items.length
export const score = Math.round(categories.reduce((sum, c) => sum + points(c), 0))
