const router = require('express').Router();
const fs = require('fs');
const path = require('path');
const db = require('../db');
const upload = require('../upload');

const removeFile = (name) =>
  name && fs.unlink(path.join(__dirname, '../../uploads', name), () => {});

function validate({ title, description, publish_date }) {
  const errors = {};

  if (!title || title.trim().length < 3){
     errors.title = 'Title must be at least 3 characters';
  }
  if (!description || description.trim().length < 10) {
    errors.description = 'Description must be at least 10 characters';
  }
  if (!publish_date || isNaN(Date.parse(publish_date))) {
    errors.publish_date = 'Valid publish date required';
  }
  return errors;
}

// READ ALL
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM posts ORDER BY publish_date DESC, id DESC');
    res.json(rows);
  } catch (e) {
     next(e); 
  }
});

// READ ONE
router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM posts WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Post not found' });
    res.json(rows[0]);
  } catch (e) { 
    next(e); 
  }
});

// CREATE
router.post('/', upload.single('image'), async (req, res, next) => {
  try {
    const errors = validate(req.body);
    if (!req.file) {
         errors.image = 'Image is required';
    }
    if (Object.keys(errors).length) {
      removeFile(req.file?.filename);
      return res.status(422).json({ errors });
    }
    const { title, description, publish_date } = req.body;
    const [result] = await db.query(
      'INSERT INTO posts (title, description, image, publish_date) VALUES (?, ?, ?, ?)',
      [title.trim(), description.trim(), req.file.filename, publish_date]
    );
    res.status(201).json({ id: result.insertId });
  } catch (e) {
     next(e); 
  }
});

// UPDATE
router.put('/:id', upload.single('image'), async (req, res, next) => {
  try {
    const errors = validate(req.body);
    if (Object.keys(errors).length) {
      removeFile(req.file?.filename);
      return res.status(422).json({ errors });
    }
    const [rows] = await db.query('SELECT image FROM posts WHERE id = ?', [req.params.id]);
    if (!rows.length) { removeFile(req.file?.filename); return res.status(404).json({ message: 'Post not found' }); }

    const image = req.file ? req.file.filename : rows[0].image;
    const { title, description, publish_date } = req.body;
    await db.query(
      'UPDATE posts SET title=?, description=?, image=?, publish_date=? WHERE id=?',
      [title.trim(), description.trim(), image, publish_date, req.params.id]
    );
    if (req.file) removeFile(rows[0].image); // delete old image
    res.json({ message: 'Updated' });
  } catch (e) {
     next(e);
   }
});

// DELETE
router.delete('/:id', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT image FROM posts WHERE id = ?', [req.params.id]);
    if (!rows.length) {
        return res.status(404).json({ message: 'Post not found' });
    }
    await db.query('DELETE FROM posts WHERE id = ?', [req.params.id]);
    removeFile(rows[0].image);
    res.json({ message: 'Deleted' });
  } catch (e) {
     next(e);
   }
});

module.exports = router;