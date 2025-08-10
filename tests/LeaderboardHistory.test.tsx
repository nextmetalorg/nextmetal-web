import test from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import LeaderboardHistory from '../src/components/joinpresale/LeaderboardHistory'

const noop = () => ''

test('LeaderboardHistory renders leader data', () => {
  const html = renderToStaticMarkup(
    <LeaderboardHistory leaders={[{ address: '0xabc', tokens: 5, amount: 10 }]} formatNumber={noop} getFontSize={noop} />
  )
  assert.ok(html.includes('0xabc'))
})

test('LeaderboardHistory handles empty list', () => {
  const html = renderToStaticMarkup(
    <LeaderboardHistory leaders={[]} formatNumber={noop} getFontSize={noop} />
  )
  assert.ok(!html.includes('<tr'))
})
