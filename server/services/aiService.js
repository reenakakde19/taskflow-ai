const mock = {
  description: title => `Define the outcome for “${title}”, gather the resources you need, and complete the work in focused steps. Set a clear success criterion, allow time to review the result, and note any follow-up actions.`,
  breakdown: title => [`Clarify the goal and success criteria for ${title}`, 'Gather the information and tools required', 'Complete the first focused work session', 'Review progress and address blockers', 'Finish, verify, and share the outcome'],
  suggestions: () => ['Choose your three most important outcomes for today.', 'Break large tasks into steps that each fit in a focused work session.', 'Schedule demanding work during your highest energy hours.', 'Review overdue tasks and reset realistic due dates.', 'Finish the day with a short plan for tomorrow.']
};

export async function generate(kind, input) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return { result: mock[kind](input), source: 'mock' };
  const prompts = {
    description: `Write one practical, specific task description in 2-4 sentences for this task title: ${input}`,
    breakdown: `Break this task into 5-7 short, actionable steps. Return only a JSON array of strings. Task: ${input}`,
    suggestions: `Give 5 concise, practical productivity suggestions for a personal task management app. Return only a JSON array of strings.`
  };
  const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: prompts[kind] }] }] })
  });
  if (!response.ok) throw new Error(`Gemini request failed (${response.status})`);
  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.map(p => p.text).join('')?.trim();
  if (!text) throw new Error('Gemini returned an empty response');
  if (kind === 'description') return { result: text, source: 'gemini' };
  try { const parsed = JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, '')); if (Array.isArray(parsed)) return { result: parsed, source: 'gemini' }; } catch { /* fall through */ }
  return { result: text.split('\n').map(x => x.replace(/^\s*(?:\d+[.)]|[-*])\s*/, '').trim()).filter(Boolean), source: 'gemini' };
}
