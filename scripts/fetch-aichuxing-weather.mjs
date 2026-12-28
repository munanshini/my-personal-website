// 给「爱出行」取天气预报，跟网页一起部署。
//   node scripts/fetch-aichuxing-weather.mjs dist
// 两份各管各的：weather.json 是 15 座常去的城市；weather-near.json 是短途的去处和住的城市，多两列风，山上的按山的高度取。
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

// usable：线上那份还能不能接着用。城市那份顺序要一模一样；短途那份网页会自己挑认得的，条数对得上就行
async function put({ name, from, to, days, keys, usable }) {
  try {
    const source = resolve(dir, from)
    if (!existsSync(source)) throw new Error(`没找到 ${from}`)
    const places = { days, ...JSON.parse(readFileSync(source, 'utf8')) }
    let weather
    try {
      weather = await fresh(name, places, keys)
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
])
