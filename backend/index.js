const express = require('express');
const cors = require('cors');
const app = express();
const jwt = require("jsonwebtoken");

const { registrarUsuario, verificarCredenciales, obtenerUsuario } = require('./consultas');

app.listen(3000, console.log("SERVER ON"));
app.use(cors());
app.use(express.json());

const reportarConsulta = async (req, res, next) => {
    const parametros = req.query;
    const url = req.url;
    console.log(`
        Hoy ${new Date()}
        Se ha recibido una consulta en la ruta ${url} con los parámetros:
        `, parametros);
    next();
};

const verificarCredencialesVacias = (req, res, next) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).send("Faltan credenciales (email o password)");
    }
    next();
};

const validarToken = (req, res, next) => {
    try {
        const Authorization = req.header("Authorization");
        if (!Authorization) {
            return res.status(401).send("Token no proporcionado");
        }
        const token = Authorization.split("Bearer ")[1];
        jwt.verify(token, "az_AZ");
        next();
    } catch (error) {
        res.status(401).send("Token inválido o expirado");
    }
};

 app.post("/usuarios", reportarConsulta, async (req, res) => {
    try {
        const usuario = req.body;
        await registrarUsuario(usuario);
        res.send("Usuario creado con éxito");
    } catch (error) {
        res.status(500).send(error);
    }
}); 

app.post("/login", reportarConsulta, verificarCredencialesVacias, async (req, res) => {
    try {
        const { email, password } = req.body;
        await verificarCredenciales(email, password);
        const token = jwt.sign({ email }, "az_AZ");
        res.send(token);
    } catch (error) {
        console.log(error);
        res.status(error.code || 500).send(error.message || error);
    }
});

app.get("/usuarios", reportarConsulta, validarToken, async (req, res) => {
    try {
        const Authorization = req.header("Authorization");
        const token = Authorization.split("Bearer ")[1];
        const { email } = jwt.decode(token);
        
        const usuario = await obtenerUsuario(email);
        res.json(usuario);
    } catch (error) {
        res.status(error.code || 500).send(error.message || error);
    }
});

app.use((req, res) => {
    res.status(404).send("Esta ruta no existe");
});