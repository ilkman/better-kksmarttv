import assert from 'node:assert/strict'
import test from 'node:test'
import { allStations, site } from '../src/stations.js'

test('every configured stream and player link matches the official directory', async () => {
  const response = await fetch('https://www.kuzeykibrissmart.tv/dmxConnect/api/tvtable.php', {
    signal: AbortSignal.timeout(15000),
  })
  assert.equal(response.status, 200)
  const { query } = await response.json()
  const active = query.filter(row => Number(row.isActive) === 1)
  assert.equal(site, 'https://www.kuzeykibrissmart.tv')
  assert.deepEqual(allStations.map(s => s.id).sort(), active.map(row => row.appname).sort())
  for (const station of allStations) {
    const row = active.find(row => row.appname === station.id)
    assert.equal(station.stream, row.tvhls, station.id)
    assert.equal(station.url, site + '/tv/' + station.id)
  }
})
