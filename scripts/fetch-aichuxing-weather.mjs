// 给「爱出行」取一份 15 座城市的天气预报，跟网页一起部署。
//   node scripts/fetch-aichuxing-weather.mjs dist
// 没取到就接着用线上那份；线上也没有就不放，网页会自己去找 Open-Meteo。
// 任何情况都正常退出，不能因为天气拦住整个网站的部署。
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const DAYS = 10
const LIVE = 'https://zhangnanai.com/words/vibe-coding/aichuxing-next/weather.json'
const DAILY = ['temperature_2m_max', 'temperature_2m_min', 'precipitation_probability_max', 'precipitation_sum', 'weather_code']
const dir = resolve(process.argv[2] ?? 'dist', 'words/vibe-coding/aichuxing-next')
const sleep = ms => new Promise(done => setTimeout(done, ms))

async function getJson(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.json()
}

function check(list, count) {
  if (!Array.isArray(list) || list.length !== count) throw new Error('城市数不对')
  return list.map(({ daily }) => {
    if (daily?.time?.length !== DAYS || DAILY.some(key => daily[key]?.length !== DAYS)) throw new Error('天数不对')
    if (![...daily.temperature_2m_max, ...daily.temperature_2m_min, ...daily.weather_code].every(Number.isFinite)) throw new Error('有空的温度')
    return { daily: Object.fromEntries(['time', ...DAILY].map(key => [key, daily[key]])) }
  })
}

async function fresh({ order, lat, lon, tz }) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&timezone=${tz.map(encodeURIComponent)}&forecast_days=${DAYS}&daily=${DAILY}`
  for (let attempt = 1; ; attempt++) {
    try {
      return { at: Date.now(), order, data: check(await getJson(url), order.length) }
    } catch (error) {
      console.log(`第 ${attempt} 次没取到：${error.message}`)
      if (attempt === 4) throw error
      await sleep(attempt * 15000)
    }
  }
}

try {
  const source = resolve(dir, 'weather-cities.json')
  if (!existsSync(source)) throw new Error('没找到 weather-cities.json')
  const cities = JSON.parse(readFileSync(source, 'utf8'))
  let weather
  try {
    weather = await fresh(cities)
  } catch {
    weather = await getJson(LIVE)
    if (!Number.isFinite(weather?.at) || weather.order?.join() !== cities.order.join()) throw new Error('线上那份也用不了')
    console.log('接着用线上那份')
  }
  writeFileSync(resolve(dir, 'weather.json'), JSON.stringify(weather))
  console.log(`天气 ${weather.order.length} 座城市，取于 ${new Date(weather.at).toISOString()}`)
} catch (error) {
  console.log(`::warning::爱出行的天气没放上：${error.message}`)
}
