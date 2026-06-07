const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Database setup
const db = new sqlite3.Database('./expenses.db', (err) => {
  if (err) {
    console.error('Error opening database', err);
  } else {
    console.log('✅ Connected to SQLite database.');
    db.run(`CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL NOT NULL,
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      description TEXT
    )`);
  }
});

// Add Expense
app.post('/expenses', (req, res) => {
  const { amount, category, date, description } = req.body;
  if (!amount || !category || !date) {
    return res.status(400).json({ error: 'Amount, category, and date are required' });
  }
  db.run('INSERT INTO expenses (amount, category, date, description) VALUES (?, ?, ?, ?)',
    [amount, category, date, description],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: this.lastID, amount, category, date, description });
    });
});

// Get All Expenses
app.get('/expenses', (req, res) => {
  db.all('SELECT * FROM expenses ORDER BY date DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Get One Expense
app.get('/expenses/:id', (req, res) => {
  db.get('SELECT * FROM expenses WHERE id = ?', [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Expense not found' });
    res.json(row);
  });
});

// Update Expense
app.put('/expenses/:id', (req, res) => {
  const { amount, category, date, description } = req.body;
  db.run('UPDATE expenses SET amount = ?, category = ?, date = ?, description = ? WHERE id = ?',
    [amount, category, date, description, req.params.id],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'Expense not found' });
      res.json({ message: 'Expense updated successfully' });
    });
});

// Delete Expense
app.delete('/expenses/:id', (req, res) => {
  db.run('DELETE FROM expenses WHERE id = ?', [req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Expense not found' });
    res.json({ message: 'Expense deleted successfully' });
  });
});

// Filter by Category
app.get('/expenses/category/:category', (req, res) => {
  db.all('SELECT * FROM expenses WHERE category = ? ORDER BY date DESC', [req.params.category], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});