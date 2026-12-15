import { describe, expect, test } from 'vitest'

import { evaluateBudgets, type Measurements } from '../../scripts/lighthouse-budgets'

const passingReport = (): Measurements => ({
  categories: {
    accessibility: { score: 0.95 },
    'best-practices': { score: 0.95 },
    performance: { score: 0.9 },
    seo: { score: 0.95 }
  },
  audits: {
    'cumulative-layout-shift': { numericValue: 0.1 },
    'largest-contentful-paint': { numericValue: 2500 },
    'total-blocking-time': { numericValue: 200 }
  }
})

describe('Lighthouse release budgets', () => {
  test('accepts the existing seven thresholds at their boundaries', () => {
    const results = evaluateBudgets([passingReport(), passingReport(), passingReport()])
    expect(results).toHaveLength(7)
    expect(results.every(result => result.passed)).toBe(true)
  })

  test('retains optimistic aggregation across three complete runs', () => {
    const slower = passingReport()
    slower.categories.performance = { score: 0.8 }
    slower.audits['largest-contentful-paint'] = { numericValue: 3000 }
    expect(evaluateBudgets([slower, passingReport(), slower]).every(result => result.passed)).toBe(true)
    const failures = evaluateBudgets([slower, slower, slower]).filter(result => !result.passed)
    expect(failures.map(result => result.id)).toEqual(['performance', 'largest-contentful-paint'])
  })

  test('rejects incomplete and empty collections', () => {
    expect(() => evaluateBudgets([])).toThrow('Expected 3 Lighthouse runs')
    expect(() => evaluateBudgets([passingReport(), passingReport()])).toThrow('Expected 3 Lighthouse runs')
  })

  test('fails on a browser error even when scores are present', () => {
    const failed = {
      ...passingReport(),
      runtimeError: { message: 'Navigation failed' }
    }
    expect(() => evaluateBudgets([failed, passingReport(), passingReport()])).toThrow('Navigation failed')
  })

  test.each([undefined, null, Number.NaN, Number.POSITIVE_INFINITY, -1])(
    'rejects missing or invalid scores: %s',
    score => {
      const invalid = passingReport()
      invalid.categories.seo = score === undefined ? undefined : { score }
      expect(() => evaluateBudgets([invalid, passingReport(), passingReport()])).toThrow('measurement: seo')
    }
  )

  test('rejects missing metric values instead of passing a partial run', () => {
    const invalid = passingReport()
    invalid.audits['total-blocking-time'] = {}
    expect(() => evaluateBudgets([invalid, passingReport(), passingReport()])).toThrow('total-blocking-time')
  })
})
