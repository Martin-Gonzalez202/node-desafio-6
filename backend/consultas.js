const { Pool } = require('pg')
const bcrypt = require('bcryptjs');

const pool = new Pool({
    host: 'localhost',
    user: 'postgres',
    password: 'postgres',
    database: 'softjobs',
    allowExitOnIdle: true
})

const registrarUsuario = async (usuario) => {
    
    let { email, password, rol, lenguage } = usuario; 
    const passwordEncriptada = bcrypt.hashSync(password);
    
    const values = [email, passwordEncriptada, rol, lenguage];
    const consulta = "INSERT INTO usuarios values (DEFAULT, $1, $2, $3, $4)";
    await pool.query(consulta, values);
}

const verificarCredenciales = async (email, password) => {
    const values = [email];
    const consulta = "SELECT * FROM usuarios WHERE email = $1";
    const { rows: [usuario], rowCount } = await pool.query(consulta, values);
    
    if (!rowCount) {
        throw { code: 404, message: "No se encontró ningún usuario con este email" };
    }

    const { password: passwordEncriptada } = usuario;
    const passwordEsCorrecta = bcrypt.compareSync(password, passwordEncriptada);
    
    if (!passwordEsCorrecta) {
        throw { code: 401, message: "Contraseña incorrecta"};
    }
}

const obtenerUsuario = async(email) => {
    const consulta = "SELECT * FROM usuarios WHERE email = $1";
    const values = [email];
    const { rows, rowCount } = await pool.query(consulta, values);
    if (rowCount === 0) {
        throw { code: 404, message: "No se encontró ningún usuario con este email" };
    }
    return rows[0];
}

module.exports = { registrarUsuario, verificarCredenciales, obtenerUsuario};