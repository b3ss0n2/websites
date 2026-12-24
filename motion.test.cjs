const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')

;(async () => {
  const browser = await chromium.launch()
  try {
    for (const reducedMotion of ['no-preference', 'reduce']) {
      const motion = reducedMotion === 'no-preference'
      for (const width of [390, 1440]) {
        const page = await browser.newPage({ reducedMotion, viewport:{ width, height:844 } })
        const errors = []
        page.on('pageerror', e => errors.push(e.message))
        page.setDefaultTimeout(3000)
        for (const site of ['forest','flowers','steam','body','learn']) {
          await page.goto(pathToFileURL('dist/'+site+'/index.html').href)
          const moving = selector => page.locator(selector).first().evaluate(el => el.getAnimations().length > 0)
          assert.equal(await moving('h1'), motion, site+' heading')
          // Exercise real menu links, including closing the mobile dialog.
          if (width === 390) await page.locator('.menu').click()
          const link = page.locator(width === 390 ? 'dialog a' : 'nav a').last()
          const target = await link.getAttribute('href')
          await link.click()
          assert.equal(await moving('.scene img'), motion, site + ' scroll-linked photo')
          const distance = () => page.locator(target).evaluate(el =>
            Math.min(el.getBoundingClientRect().top, document.documentElement.scrollHeight - innerHeight - scrollY))
          if (motion) {
            await page.waitForFunction(() => window.scrollY > 0)
            assert.ok(await distance() > 5, site + ' should slide through intermediate positions')
          }
          await page.waitForFunction(hash => {
            const remaining = document.documentElement.scrollHeight - innerHeight - scrollY
            return Math.abs(Math.min(document.querySelector(hash).getBoundingClientRect().top, remaining)) < 2
          }, target)
          await page.locator('#faq').evaluate(el => el.scrollIntoView({behavior:'instant'}))
          await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
          if (!motion) assert.equal(await moving('#faq'), false)
          await page.locator('#faq summary').first().evaluate(el => el.click())
          assert.equal(await moving('#faq details p'), motion, site+' faq')
          if (site === 'forest') {
            await page.evaluate(() => {
              const next = document.querySelector('[data-do="slide:1"]')
              next.click()
              next.click()
            })
            await page.waitForFunction(() => document.querySelector('#counter').textContent.startsWith('03'))
            assert.equal(await page.locator('.outgoing').count(), Number(motion))
            await page.locator('.outgoing').waitFor({state:'detached'})
            await page.locator('[data-do="slide:-1"]').evaluate(el => el.click())
            await page.waitForFunction(() => document.querySelector('#counter').textContent.startsWith('02'))
          }
          if (site === 'steam') {
            await page.locator('header button').first().evaluate(el => el.click())
            assert.equal(await moving('dialog'), motion)
            await page.locator('#when').fill('' + await page.evaluate(() => date(new Date(date(1)).getUTCDate() === 25 ? 2 : 1)))
            await page.locator('.extra input').first().evaluate(el => el.click())
            assert.equal(await moving('.bill'), motion)
            assert.equal(await moving('.figure'), motion)
            assert.equal(await moving('.extra input'), motion)
            await page.locator('[data-do=confirm]').evaluate(el => el.click())
            assert.equal(await moving('.confirmed path'), motion)
            await page.keyboard.press('Escape')
          }
          if (site === 'flowers') {
            await page.selectOption('#price',{index:1})
            assert.equal(await moving('#list article'), motion)
            await page.evaluate(() => {
              const price = document.querySelector('#price')
              for (const index of [0,2,1,0]) {
                price.selectedIndex = index
                price.dispatchEvent(new Event('change', {bubbles:true}))
              }
            })
            assert.equal(await page.locator('#list article').count(), 6)
            assert.equal(await moving('#list article'), motion)
            assert.equal(await page.evaluate(() => document.body.scrollWidth), width)
          }
          if (!motion) assert.equal(await page.evaluate(() => document.getAnimations().length), 0)
        }
        assert.deepEqual(errors, [])
        console.log(width, reducedMotion, 'OK')
        await page.close()
      }
    }
  } finally { await browser.close() }
})()
