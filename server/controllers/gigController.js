const mongoose = require('mongoose');
const Gig = require('../models/Gig');

const SEO_KEYWORDS = [
  'professional', 'expert', 'fast', 'quality', 'affordable',
  'custom', 'unique', 'creative', 'responsive', 'modern',
  'web', 'design', 'develop', 'seo', 'social', 'logo',
  'app', 'mobile', 'react', 'nodejs', 'wordpress', 'shopify',
  'ecommerce', 'landing', 'portfolio', 'business', 'brand',
];

function scoreGig(title = '', description = '', tags = []) {
  let score = 0;
  const breakdown = {};

  let titleScore = 0;
  if (title.length >= 20) titleScore += 10;
  if (title.length >= 40) titleScore += 10;
  const titleKws = SEO_KEYWORDS.filter(kw => title.toLowerCase().includes(kw));
  if (titleKws.length >= 1) titleScore += 10;
  score += titleScore;
  breakdown.title = titleScore;

  let kwScore = 0;
  const descKws = SEO_KEYWORDS.filter(kw => description.toLowerCase().includes(kw));
  if (descKws.length >= 2) kwScore += 15;
  if (descKws.length >= 5) kwScore += 15;
  score += kwScore;
  breakdown.keywords = kwScore;

  let descScore = 0;
  if (description.length >= 100) descScore += 10;
  if (description.length >= 300) descScore += 10;
  if (description.length >= 600) descScore += 5;
  score += descScore;
  breakdown.description = descScore;

  let tagScore = 0;
  if (tags.length >= 3) tagScore += 8;
  if (tags.length >= 5) tagScore += 7;
  score += tagScore;
  breakdown.tags = tagScore;

  return { score: Math.min(score, 100), breakdown };
}

function getSuggestions(title = '', description = '', tags = []) {
  const tips = [];
  if (title.length < 20) tips.push('Title is too short — aim for at least 40 characters.');
  if (title.length < 40) tips.push('Make your title longer and more descriptive.');
  const titleKws = SEO_KEYWORDS.filter(kw => title.toLowerCase().includes(kw));
  if (titleKws.length === 0) tips.push("Add keywords like 'professional', 'custom', or your skill name in the title.");
  if (!description || description.length < 100) tips.push('Description is too short — write at least 100 characters.');
  if (description.length < 300) tips.push('Aim for 300+ characters in your description for better ranking.');
  const descKws = SEO_KEYWORDS.filter(kw => description.toLowerCase().includes(kw));
  if (descKws.length < 3) tips.push('Include more service-related keywords in your description.');
  if (!tags || tags.length < 3) tips.push('Add at least 3 tags to improve discoverability.');
  if (tags.length > 0 && tags.length < 5) tips.push('Add 5 tags for maximum reach.');
  return tips;
}

function improveTitle(title = '') {
  if (!title || title.trim().length === 0) return '';
  if (title.toLowerCase().startsWith('i will')) return title;
  return `I will provide professional ${title} with fast delivery and 100% satisfaction`;
}

function parseTags(tags) {
  if (Array.isArray(tags)) return tags.map(t => t.trim()).filter(Boolean);
  if (typeof tags === 'string') return tags.split(',').map(t => t.trim()).filter(Boolean);
  return [];
}

// POST /api/gig/analyze
async function analyzeGig(req, res) {
  try {
    const { title, description, tags } = req.body;

    if (!title || title.trim().length === 0) {
      return res.status(400).json({ error: 'Title is required to analyze your gig.' });
    }

    const tagArray = parseTags(tags);
    const { score, breakdown } = scoreGig(title, description || '', tagArray);
    const suggestions = getSuggestions(title, description || '', tagArray);
    const improved = improveTitle(title);

    const grade =
      score >= 80 ? 'Excellent' :
      score >= 60 ? 'Good' :
      score >= 40 ? 'Average' : 'Needs Work';

    return res.status(200).json({
      score,
      grade,
      breakdown,
      suggestions,
      improvedTitle: improved,
      originalTitle: title,
    });

  } catch (err) {
    console.error('analyzeGig error:', err.message);
    return res.status(500).json({ error: 'Server error: ' + err.message });
  }
}

// POST /api/gig/save
async function saveGig(req, res) {
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ error: 'Database not connected.' });
  try {
    const { title, description, tags, link, platform } = req.body;

    if (!title || title.trim().length === 0) {
      return res.status(400).json({ error: 'Title is required.' });
    }

    const tagArray = parseTags(tags);
    const { score } = scoreGig(title, description || '', tagArray);

    const gig = new Gig({
      title: title.trim(),
      description: description || '',
      tags: tagArray,
      link: link || '',
      platform: platform || 'fiverr',
      score,
    });

    await gig.save();
    return res.status(201).json({ message: 'Gig saved!', gig });

  } catch (err) {
    console.error('saveGig error:', err.message);
    return res.status(500).json({ error: 'Could not save gig: ' + err.message });
  }
}

// GET /api/gig/all
async function getGigs(req, res) {
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ error: 'Database not connected.' });
  try {
    const gigs = await Gig.find().sort({ createdAt: -1 });
    return res.json(gigs);
  } catch (err) {
    console.error('getGigs error:', err.message);
    return res.status(500).json({ error: 'Could not fetch gigs: ' + err.message });
  }
}

// DELETE /api/gig/:id
async function deleteGig(req, res) {
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ error: 'Database not connected.' });
  try {
    await Gig.findByIdAndDelete(req.params.id);
    return res.json({ message: 'Gig deleted.' });
  } catch (err) {
    console.error('deleteGig error:', err.message);
    return res.status(500).json({ error: 'Could not delete gig: ' + err.message });
  }
}

module.exports = { analyzeGig, saveGig, getGigs, deleteGig };