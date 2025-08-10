import test from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import TransactionsHistory from '../src/components/joinpresale/TransactionsHistory'

const noop = () => ''

const history = [{ address: '0xdef', date: new Date().toISOString(), amount: 1, tokens: 2 }]

test('TransactionsHistory renders history rows', () => {
  const html = renderToStaticMarkup(
    <TransactionsHistory history={history} formatNumber={noop} getFontSize={noop} loading={false} />
  )
  assert.ok(html.includes('0xdef'))
})

test('TransactionsHistory handles empty history', () => {
  const html = renderToStaticMarkup(
    <TransactionsHistory history={[]} formatNumber={noop} getFontSize={noop} loading={false} />
  )
  assert.ok(html.includes('No transactions'))
})
