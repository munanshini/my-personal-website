// 给「爱出行」取天气预报，跟网页一起部署。
//   node scripts/fetch-aichuxing-weather.mjs dist
// 三份各管各的：weather.json 是 15 座有整套资料的城市；weather-near.json 是短途的去处和住的城市，多两列风，山上的按山的高度取；
// weather-more.json 是另外五百多座能搜到的城市，压得很小，网页取回去自己挑用得上的。
// 哪一份没取到，就接着用线上那一份；线上也没有就不放，网页会自己去找 Open-Meteo。
// 任何情况都正常退出，不能因为天气拦住整个网站的部署。
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const LIVE = 'https://zhangnanai.com/words/vibe-coding/aichuxing-next/'
const DAILY = ['temperature_2m_max', 'temperature_2m_min', 'precipitation_probability_max', 'precipitation_sum', 'weather_code']
const dir = resolve(process.argv[2] ?? 'dist', 'words/vibe-coding/aichuxing-next')
const sleep = ms => new Promise(done => setTimeout(done, ms))

async function getJson(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.json()
}

function check(list, count, days, keys) {
  if (!Array.isArray(list) || list.length !== count) throw new Error('地方数不对')
  return list.map(({ daily }) => {
    if (daily?.time?.length !== days || keys.some(key => daily[key]?.length !== days)) throw new Error('天数不对')
    if (![...daily.temperature_2m_max, ...daily.temperature_2m_min, ...daily.weather_code].every(Number.isFinite)) throw new Error('有空的温度')
    return { daily: Object.fromEntries(['time', ...keys].map(key => [key, daily[key]])) }
  })
}

async function fresh(name, { order, lat, lon, tz, ele, days }, keys) {
  const zones = new Set(tz).size > 1 ? tz : tz.slice(0, 1)
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}${ele ? `&elevation=${ele}` : ''}&timezone=${zones.map(encodeURIComponent)}&forecast_days=${days}&daily=${keys}`
  for (let attempt = 1; ; attempt++) {
    try {
      return { at: Date.now(), order, data: check(await getJson(url), order.length, days, keys) }
    } catch (error) {
      console.log(`${name}第 ${attempt} 次没取到：${error.message}`)
      if (attempt === 4) throw error
      await sleep(attempt * 15000)
    }
  }
}

// Open-Meteo 一分钟最多给 600 处，这一份就有五百多处：国内的先取，等满一分钟再取国外的。
// 每座写成一行 [比 from 晚几天, 每天的高, 低, 降水%, 毫米×10, 天气码]，全是整数，一共八十来 KB。
// 部署这一步最多 5 分钟，到点还没取全就用线上那份
async function many(name, { order, lat, lon, tz, days }, keys) {
  const started = Date.now()
  const home = tz.filter(zone => zone === tz[0]).length
  const half = Math.ceil(home / 2)
  const rows = []
  for (const [begin, end] of [[0, half], [half, home], [home, order.length]]) {
    const cut = list => list.slice(begin, end)
    if (begin === home) await sleep(Math.max(0, started + 65000 - Date.now()))
    for (let attempt = 1; ; attempt++) {
      try {
        const zones = begin === home ? cut(tz) : [tz[0]]
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${cut(lat)}&longitude=${cut(lon)}&timezone=${zones.map(encodeURIComponent)}&forecast_days=${days}&daily=${keys}`
        rows.push(...check(await getJson(url), end - begin, days, keys))
        break
      } catch (error) {
        console.log(`${name}第 ${begin + 1} 到 ${end} 座，第 ${attempt} 次没取到：${error.message}`)
        if (Date.now() - started > 130000) throw error
        await sleep(62000)
      }
    }
  }
  const from = rows.map(({ daily }) => daily.time[0]).sort()[0]
  const int = (list, times = 1) => list.map(value => (Number.isFinite(value) ? Math.round(value * times) : null))
  const data = rows.map(({ daily }) => [
    Math.round((Date.parse(daily.time[0]) - Date.parse(from)) / 864e5),
    int(daily.temperature_2m_max), int(daily.temperature_2m_min), int(daily.precipitation_probability_max), int(daily.precipitation_sum, 10), daily.weather_code,
  ])
  return { at: Date.now(), from, order, data }
}

// usable：线上那份还能不能接着用。城市那份顺序要一模一样；短途那份网页会自己挑认得的，条数对得上就行
async function put({ name, from, to, days, keys, usable, get }) {
  try {
    const source = resolve(dir, from)
    if (!existsSync(source)) throw new Error(`没找到 ${from}`)
    const places = { days, ...JSON.parse(readFileSync(source, 'utf8')) }
    let weather
    try {
      weather = await (get ?? fresh)(name, places, keys)
    } catch {
      weather = await getJson(LIVE + to)
      if (!Number.isFinite(weather?.at) || !usable(weather, places)) throw new Error('线上那份也用不了')
      console.log(`${name}接着用线上那份`)
    }
    writeFileSync(resolve(dir, to), JSON.stringify(weather))
    console.log(`${name} ${weather.order.length} 处，取于 ${new Date(weather.at).toISOString()}`)
  } catch (error) {
    console.log(`::warning::爱出行的天气没放上（${name}）：${error.message}`)
  }
}

await Promise.all([
  put({ name: '城市', from: 'weather-cities.json', to: 'weather.json', days: 10, keys: DAILY, usable: (weather, places) => weather.order?.join() === places.order.join() }),
  put({ name: '短途', from: 'weather-near-cities.json', to: 'weather-near.json', days: 12, keys: [...DAILY, 'wind_speed_10m_max', 'wind_gusts_10m_max'], usable: weather => Array.isArray(weather.order) && weather.data?.length === weather.order.length }),
  put({ name: '更多城市', from: 'weather-more-cities.json', to: 'weather-more.json', days: 10, keys: DAILY, get: many, usable: weather => typeof weather.from === 'string' && Array.isArray(weather.order) && weather.data?.length === weather.order.length }),
])
