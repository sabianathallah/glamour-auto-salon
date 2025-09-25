const express = require('express')
const session = require('express-session')
const app = express()
const port = 3000
const path = require('path');
app.use('/vendor/chartjs', express.static(path.join(__dirname, 'node_modules/chart.js/dist')));


const Controller = require('./controllers/controller')
const { injectUser, isLoggedIn, isAdmin } = require('./middlewares/auth')

app.use(injectUser)

app.use(express.urlencoded({ extended: true }))

app.use(session({
  name: 'sid',
  secret: 'dev-secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: false,      
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60
  }
}))

app.set('view engine', 'ejs')


// ====== LANDING ======
app.get('/', Controller.landingPage)

// ====== AUTH ======
app.get('/login', Controller.getLogin)
app.post('/login', Controller.postLogin)
app.get('/register', Controller.getRegister)
app.post('/register', Controller.postRegister)
app.get('/logout', Controller.logout)

// ====== PRODUCT & CATEGORY ======
app.get('/productList', isLoggedIn, Controller.productList)
app.get('/categoryList', isLoggedIn, Controller.categoryList)

// ====== ORDER ======
app.post('/orders/add/:productId', isLoggedIn, Controller.addItem)     // tambah produk ke order
app.get('/orders/current', isLoggedIn, Controller.redirectToCurrent)   // ambil order pending
app.get('/orders/:orderId', isLoggedIn, Controller.orderShow)               // detail order
app.post('/orders/:orderId/items/:detailId/update', isLoggedIn, Controller.updateQty)
app.post('/orders/:orderId/items/:detailId/delete', isLoggedIn, Controller.removeItem)
app.post('/orders/:orderId/pay', isLoggedIn, Controller.pay)

// ====== ADMIN ======
app.get('/admin', isLoggedIn, isAdmin, Controller.admin);


// ====== ERROR HANDLER ======
app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).send(err.message || 'Internal Server Error')
})

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`)
})
