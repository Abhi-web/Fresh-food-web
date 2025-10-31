const express = require('express')
const path = require('path')
const fs = require('fs')
const bodyParser = require('body-parser')
const cors = require('cors')
const { nanoid } = require('nanoid')

const DATA_DIR = path.join(__dirname, 'data')
if(!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR)
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json')
const MENU_FILE = path.join(DATA_DIR, 'menu.json')

function readJson(file, fallback){
  try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch(e){ return fallback }
}
function writeJson(file, data){ fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8') }

const app = express()
app.use(cors())
app.use(bodyParser.json())

// Serve static frontend
app.use(express.static(path.join(__dirname)))

// API: get menu
app.get('/api/menu', (req, res) => {
  const menu = readJson(MENU_FILE, [])
  res.json({ ok: true, menu })
})

// API: post order
app.post('/api/orders', (req, res) => {
  const body = req.body || {}
  const items = Array.isArray(body.items) ? body.items : []
  const total = typeof body.total === 'number' ? body.total : items.reduce((s,i)=> s + (i.price||0)*(i.qty||0), 0)

  if(items.length === 0){ return res.status(400).json({ ok: false, message: 'Cart empty' }) }

  const orders = readJson(ORDERS_FILE, [])
  const order = {
    id: nanoid(),
    createdAt: new Date().toISOString(),
    items,
    total,
    status: 'pending'
  }
  orders.push(order)
  try { writeJson(ORDERS_FILE, orders) } catch(e){ console.error('write orders error', e) }

  res.json({ ok: true, orderId: order.id })
})

// update order status (e.g., mark as paid)
app.patch('/api/orders/:id', (req, res) => {
  const id = req.params.id
  const { status } = req.body || {}
  if(!status) return res.status(400).json({ ok:false, message: 'Missing status' })
  const orders = readJson(ORDERS_FILE, [])
  const idx = orders.findIndex(o => o.id === id)
  if(idx === -1) return res.status(404).json({ ok:false, message: 'Order not found' })
  orders[idx].status = status
  try{ writeJson(ORDERS_FILE, orders) } catch(e){ console.error('write orders error', e); return res.status(500).json({ ok:false, message: 'Write failed' }) }
  res.json({ ok:true, order: orders[idx] })
})

// API: list orders (for debugging/admin)
app.get('/api/orders', (req, res) => {
  const orders = readJson(ORDERS_FILE, [])
  res.json({ ok: true, orders })
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => console.log(`Freshfood server running on http://localhost:${PORT}`))
