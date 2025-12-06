const jsonServer = require('json-server')
const auth = require('json-server-auth')
const multer = require('multer')

const server = jsonServer.create()
const router = jsonServer.router('db.json')
const middlewares = jsonServer.defaults()

server.use(middlewares)

// ------------------- MULTER (file upload) -------------------
server.db = router.db

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/images')
  },
  filename: function (req, file, cb) {
    let date = new Date()
    let imageFilename = date.getTime() + "_" + file.originalname
    req.body.imageFilename = imageFilename
    cb(null, imageFilename)
  }
})

const bodyParser = multer({ storage: storage }).any()

// 1) Multer MUST be first
server.use(bodyParser)

// 2) REQUIRED for json-server-auth + multipart PATCH
server.patch("/products/:id", (req, res, next) => {
  next()
})

// ------------------- PRODUCT VALIDATION (POST) -------------------
server.post("/products", (req, res, next) => {
  let date = new Date()
  req.body.createdAt = date.toISOString()

  if (req.body.price) {
    req.body.price = Number(req.body.price)
  }

  let hasErros = false
  let errors = {}

  if (!req.body.name || req.body.name.length < 2) {
    hasErros = true
    errors.name = "The name length should be atleast 2 characters"
  }

  if (!req.body.brand || req.body.brand.length < 2) {
    hasErros = true
    errors.brand = "The brand length should be atleast 2 characters"
  }

  if (!req.body.category || req.body.category.length < 2) {
    hasErros = true
    errors.category = "The category length should be atleast 2 characters"
  }

  if (!req.body.description || req.body.description.length < 10) {
    hasErros = true
    errors.description = "The description length should be atleast 10 characters"
  }

  if (req.body.price <= 0) {
    hasErros = true
    errors.price = "The price must be greater than 0"
  }

  if (hasErros) {
    res.status(400).jsonp(errors)
    return
  }

  next()
})

// ------------------- JSON-SERVER-AUTH RULES -------------------
const rules = auth.rewriter({
  users: 660,
  products: 444   // allow full access for testing
})

server.use(rules)

// 3) Auth AFTER rules and multer
server.use(auth)

// 4) Router comes last
server.use(router)

const port = process.env.PORT || 4000;
server.listen(port, () => {
  console.log("Server running on " + port);
});


