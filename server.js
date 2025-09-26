const express = require("express");
const session = require("express-session");
const path = require("path");
const mongoose = require("mongoose");

const app = express();

// ✅ Conexión a MongoDB Atlas
mongoose.connect("mongodb+srv://salamancaayalabrayandavid_db_user:eigARdTdSqgyiabj@cluster0.uuxqot8.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0")
  .then(() => console.log("✅ Conectado a MongoDB Atlas"))
  .catch(err => console.error("❌ Error al conectar a MongoDB:", err));

// 📌 Definir esquemas
const userSchema = new mongoose.Schema({
  username: String,
  password: String
});

const adopcionSchema = new mongoose.Schema({
  nombre: String,
  apellido: String,
  edad: Number,
  correo: String,
  telefono: String,
  direccion: String,
  ciudad: String,
  tipoMascota: String,
  experiencia: String,
  motivo: String
});

const User = mongoose.model("User", userSchema);
const Adopcion = mongoose.model("Adopcion", adopcionSchema);

// ⚙️ Configuración de sesiones
app.use(session({
  secret: "mi_secreto_ultra_seguro",
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false } // ⚠️ en producción usar true con HTTPS
}));

// Middleware para parsear datos
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Carpeta pública
app.use(express.static(path.join(__dirname, "public")));

// 🔒 Middleware de autenticación
function requireLogin(req, res, next) {
  if (req.session.user) {
    return next();
  } else {
    return res.redirect("/login.html");
  }
}

// 🏠 Página principal
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public/index.html"));
});

// 📝 Registro
app.post("/registro", async (req, res) => {
  const { username, password } = req.body;

  // Verificar si ya existe
  const existe = await User.findOne({ username });
  if (existe) {
    return res.send("⚠️ El usuario ya existe, intenta con otro.");
  }

  const nuevoUsuario = new User({ username, password });
  await nuevoUsuario.save();
  req.session.user = { name: username };
  res.redirect("/adopcion.html");
});

// 🔑 Login
app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  const usuario = await User.findOne({ username, password });
  if (usuario) {
    req.session.user = { name: username };
    return res.redirect("/adopcion.html");
  } else {
    return res.send("❌ Usuario o contraseña incorrectos");
  }
});

// 🚪 Logout
app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/");
  });
});

// 🐶 Adopción (protegida)
app.post("/adopcion", requireLogin, async (req, res) => {
  const nuevaSolicitud = new Adopcion(req.body);
  await nuevaSolicitud.save();
  res.send("✅ Solicitud de adopción enviada con éxito!");
});

app.get("/adopcion.html", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "public/adopcion.html"));
});

// 🚀 Puerto
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
