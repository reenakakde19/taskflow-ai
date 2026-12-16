import { generate } from '../services/aiService.js';
export async function description(req, res) { res.json(await generate('description', req.body.title.trim())); }
export async function breakdown(req, res) { res.json(await generate('breakdown', req.body.title.trim())); }
export async function suggestions(req, res) { res.json(await generate('suggestions', '')); }
