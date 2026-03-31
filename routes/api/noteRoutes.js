// routes/api/noteRoutes.js

import express from 'express';
import Note from '../../models/Note.js';
import { authMiddleware } from '../../utils/auth.js';

const router = express.Router();

// Apply authMiddleware to all routes in this file
router.use(authMiddleware);

//GET /api/notes
// Get all notes for the currently logged-in user
router.get('/', async (req, res) => {
  try {
    const notes = await Note.find({ user: req.user._id });
    res.json(notes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// POST /api/notes
 //Create a new note for the logged-in user
 
router.post('/', async (req, res) => {
  try {
    const note = await Note.create({
      ...req.body,
      user: req.user._id,
    });
    res.status(201).json(note);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/notes/:id
//Update a note if the logged-in user owns it
 
router.put('/:id', async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: 'No note found with this id!' });

    if (note.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'User is not authorized to update this note.' });
    }

    note.title = req.body.title || note.title;
    note.content = req.body.content || note.content;

    const updatedNote = await note.save();
    res.json(updatedNote);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

//DELETE /api/notes/:id
// Delete a note if the logged-in user owns it
router.delete('/:id', async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: 'No note found with this id!' });

    if (note.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'User is not authorized to delete this note.' });
    }

    await note.remove();
    res.json({ message: 'Note deleted!' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;