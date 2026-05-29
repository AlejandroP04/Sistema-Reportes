const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcryptjs');

const app = express();
app.use(cors());
app.use(express.json());

// Conexión a tu MySQL local
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root', 
    password: '', 
    database: 'sistema_reportes'
});

db.connect(err => {
    if(err) console.error('Error conectando a MySQL:', err);
    else console.log('Conexión exitosa a la Base de Datos');
});

// --- RUTA: Registro de Usuarios ---
app.post('/api/registro', async (req, res) => {
    const { nombre, correo, password } = req.body;
    try {
        const hash = await bcrypt.hash(password, 10);
        db.query('INSERT INTO usuarios (nombre, correo, password) VALUES (?, ?, ?)', 
        [nombre, correo, hash], (err) => {
            if (err) return res.status(400).json({ error: 'El correo ya está registrado' });
            res.json({ success: true, message: 'Usuario registrado' });
        });
    } catch (error) {
        res.status(500).json({ error: 'Error en el servidor' });
    }
});

// --- RUTA: Login ---
app.post('/api/login', (req, res) => {
    const { correo, password } = req.body;
    db.query('SELECT * FROM usuarios WHERE correo = ?', [correo], async (err, results) => {
        if (results.length > 0) {
            const match = await bcrypt.compare(password, results[0].password);
            if (match) return res.json({ success: true, usuario: results[0].nombre });
        }
        res.status(401).json({ error: 'Correo o contraseña incorrectos' });
    });
});

// --- RUTAS: Reportes ---
// Obtener todos los reportes para llenar el Panel
app.get('/api/reportes', (req, res) => {
    db.query('SELECT * FROM reportes ORDER BY id DESC', (err, results) => {
        if(err) return res.status(500).json({error: err.message});
        res.json(results);
    });
});

// Obtener detalles de un solo reporte
app.get('/api/reportes/:id', (req, res) => {
    db.query('SELECT * FROM reportes WHERE id = ?', [req.params.id], (err, results) => {
        if(err) return res.status(500).json({error: err.message});
        if(results.length === 0) return res.status(404).json({error: 'No encontrado'});
        res.json(results[0]);
    });
});

// Guardar un nuevo reporte
app.post('/api/reportes', (req, res) => {
    const r = req.body;
    const query = 'INSERT INTO reportes (reportero, fecha, tipo, edificio, aula, urgencia, limpieza, iluminacion, mobiliario, notas) VALUES (?,?,?,?,?,?,?,?,?,?)';
    db.query(query, [r.reportero, r.fecha, r.tipo, r.edificio, r.aula, r.urgencia, r.limpieza, r.iluminacion, r.mobiliario, r.notas], (err, result) => {
        if(err) return res.status(500).json({error: err.message});
        res.json({ success: true, id: result.insertId });
    });
});

// Marcar reporte como atendido
app.put('/api/reportes/:id', (req, res) => {
    db.query('UPDATE reportes SET estado = "Atendido" WHERE id = ?', [req.params.id], (err) => {
        if(err) return res.status(500).json({error: err.message});
        res.json({ success: true });
    });
});

// Eliminar un reporte
app.delete('/api/reportes/:id', (req, res) => {
    db.query('DELETE FROM reportes WHERE id = ?', [req.params.id], (err) => {
        if(err) return res.status(500).json({error: err.message});
        res.json({ success: true });
    });
});

// Iniciar servidor en el puerto 3000
app.listen(3000, () => {
    console.log('Servidor Backend corriendo en http://localhost:3000');
});