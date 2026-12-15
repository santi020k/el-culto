export const routes = ['/', '/en/', '/tech/', '/en/events/', '/consejo/']
export const numberOfRuns = 3

const budgets = [
  { id: 'accessibility', source: 'categories', minimum: 0.95 },
  { id: 'best-practices', source: 'categories', minimum: 0.95 },
  { id: 'performance', source: 'categories', minimum: 0.9 },
  { id: 'seo', source: 'categories', minimum: 0.95 },
  { id: 'cumulative-layout-shift', source: 'audits', maximum: 0.1 },
  { id: 'largest-contentful-paint', source: 'audits', maximum: 2500 },
  { id: 'total-blocking-time', source: 'audits', maximum: 200 }
] as const

export interface Measurements {
  categories: Record<string, { score: number | null } | undefined>
  audits: Record<string, { numericValue?: number } | undefined>
  runtimeError?: { message: string }
}

export const evaluateBudgets = (reports: readonly Measurements[]) => {
  if (reports.length !== numberOfRuns) {
    throw new Error(`Expected ${numberOfRuns} Lighthouse runs; received ${reports.length}.`)
  }

  for (const report of reports) {
    if (report.runtimeError) throw new Error(`Lighthouse failed: ${report.runtimeError.message}`)
  }

  return budgets.map(budget => {
    const values = reports.map(report => {
      const value =
        budget.source === 'categories' ? report.categories[budget.id]?.score : report.audits[budget.id]?.numericValue

      if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
        throw new Error(`Missing or invalid Lighthouse measurement: ${budget.id}.`)
      }

      return value
    })

    // Preserve Lighthouse CI's default optimistic aggregation across three runs.
    const minimum = 'minimum' in budget
    const actual = minimum ? Math.max(...values) : Math.min(...values)
    const expected = minimum ? budget.minimum : budget.maximum

    return {
      id: budget.id,
      values,
      actual,
      expected,
      operator: minimum ? '>=' : '<=',
      passed: minimum ? actual >= expected : actual <= expected
    }
  })
}
