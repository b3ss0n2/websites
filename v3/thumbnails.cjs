// Regenerate after replacing photos. The normal build needs only the resulting JSON.
const { readFileSync, readdirSync, writeFileSync } = require('node:fs')
const { chromium } = require('playwright')

async function generate() {
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage()
    async function thumbnail(file) {
      const type = file.endsWith('.jpg') ? 'jpeg' : 'webp'
      const src = 'data:image/' + type + ';base64,' + readFileSync(file, 'base64')
      return page.evaluate(async src => {
        const image = new Image()
        image.src = src
        await image.decode()
        const canvas = document.createElement('canvas')
        const scale = 64 / Math.max(image.width, image.height)
        canvas.width = Math.round(image.width * scale)
        canvas.height = Math.round(image.height * scale)
        const ctx = canvas.getContext('2d')
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
        // Blur over the opaque copy to keep the edges solid.
        const bitmap = await createImageBitmap(canvas)
        ctx.filter = 'blur(1.7px)'
        ctx.drawImage(bitmap, 0, 0)
        bitmap.close()
        return canvas.toDataURL('image/webp', .65)
      }, src)
    }
    const result = { gallery: {} }
    for (const file of readdirSync('previews/v3').filter(f => f.endsWith('.jpg')).sort()) {
      result.gallery[file] = await thumbnail('previews/v3/' + file)
      const id = file.slice(0, -4)
      const sources = new Map()
      for (const dir of [id, 'v3/' + id]) {
        for (const name of readdirSync(dir))
          if (name.endsWith('.webp')) sources.set(name, dir + '/' + name)
      }
      result[id] = {}
      for (const name of [...sources.keys()].sort())
        result[id][name] = await thumbnail(sources.get(name))
    }
    writeFileSync('v3/thumbnails.json', JSON.stringify(result, null, 2) + '\n')
  } finally {
    await browser.close()
  }
}
generate()
