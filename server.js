// Offline preview. Only files in public/ are served.
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const folder = path.join(__dirname, 'public')
const files = new Set(fs.readdirSync(folder))
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.txt': 'text/plain' }

http.createServer((req, res) => {
  const route = req.url.split('?')[0]
  if (route === '/api/admin') {
    res.writeHead(307, { Location: '/planner.html' })
    return res.end()
  }
  if (route === '/api/explain') {
    res.writeHead(503)
    return res.end('Offline demo')
  }
  const file = route === '/' ? 'index.html' : route === '/planner' ? 'planner.html' : route.slice(1)
  if (!files.has(file) || req.method !== 'GET') {
    res.writeHead(404)
    return res.end()
  }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] + '; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(fs.readFileSync(path.join(folder, file)))
}).listen(Number(process.argv[2]) || 8791, '127.0.0.1', () => console.log('Croutone: http://127.0.0.1:'+(process.argv[2]||8791)+'/'))
