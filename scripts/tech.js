// Works out which tools your projects really use, from their dependency files.
// Each line: name on the stocking, how interesting it is (higher comes first), and what to look for.
// Everyday basics such as React, Node and Express are left out on purpose.
const TOOLS = [
  ['RAG', 100, /^(langchain|llama-?index|chromadb|faiss|pinecone|qdrant-client|weaviate)/],
  ['LangGraph', 95, /^(@langchain\/)?langgraph/], ['LangChain', 92, /^(@langchain\/|langchain)/], ['MCP', 91, /^(mcp$|@modelcontextprotocol\/)/],
  ['Gemini', 90, /^(google-genai|google-generativeai|@google\/gen(erative-)?ai)/], ['Claude', 89, /^(@anthropic-ai\/|anthropic$)/],
  ['Mistral', 88, /^(@mistralai\/|mistralai$)/], ['OpenAI', 87, /^openai$/], ['PyTorch', 86, /^torch$/], ['HF', 85, /^(transformers$|@huggingface\/)/],
  ['OCR', 80, /^(tesseract\.js$|pytesseract|easyocr)/], ['Sarvam', 79, /^sarvamai$/], ['Three.js', 78, /^three$/],
  ['FastAPI', 74, /^fastapi$/], ['pgvector', 73, /^pgvector$/], ['Sockets', 70, /^(socket\.io$|websockets$)/], ['Supabase', 66, /^(supabase$|@supabase\/)/],
  ['Prisma', 64, /^(@prisma\/client|prisma)$/], ['Firebase', 62, /^firebase(-admin)?$/], ['Redis', 60, /^(redis|ioredis)$/], ['GraphQL', 59, /^graphql$/],
  ['Django', 58, /^django$/], ['MongoDB', 57, /^(mongoose|mongodb|pymongo)$/], ['Workers', 55, /^wrangler$/], ['Docker', 52, null], ['Twilio', 50, /^twilio$/], ['Playwright', 45, /^(@playwright\/test|playwright)$/],
];
const LANG = { JavaScript: 'JS', TypeScript: 'TS', 'Jupyter Notebook': 'Jupyter' };
const NOT_CODE = ['CSS', 'HTML', 'SCSS', 'Shell', 'PowerShell', 'Batchfile', 'Dockerfile', 'Makefile', 'Procfile', 'Mako', 'PLpgSQL'];

const names = {
  'package.json': t => { const p = JSON.parse(t); return Object.keys({ ...p.dependencies, ...p.devDependencies }); },
  'requirements.txt': t => t.split('\n').map(l => l.trim().split(/[\s\[<>=!~;#]/)[0].toLowerCase()).filter(Boolean),
  'pyproject.toml': t => [...t.matchAll(/["']([A-Za-z0-9_.-]+)\s*(?:\[[^\]]*\])?\s*[<>=!~"']/g)].map(m => m[1].toLowerCase()),
};

async function findTech(repos, github) {
  const score = {}, bytes = {};
  await Promise.all(repos.map(async (r, age) => {
    const add = n => { const t = TOOLS.find(x => x[0] === n); score[n] = Math.max(score[n] || 0, t[1] - age / 100); };
    if (r.language && !NOT_CODE.includes(r.language)) bytes[LANG[r.language] || r.language] = (bytes[LANG[r.language] || r.language] || 0) + 1;
    const files = (await github(`/repos/${r.full_name}/git/trees/${encodeURIComponent(r.default_branch)}?recursive=1`)).tree
      .filter(f => f.type === 'blob' && !/(^|\/)(node_modules|vendor|dist|\.venv)\//.test(f.path)).map(f => f.path);
    if (files.some(f => /(^|\/)(Dockerfile|docker-compose\.ya?ml|compose\.ya?ml)$/.test(f))) add('Docker');
    const raw = async f => { const x = await fetch(`https://raw.githubusercontent.com/${r.full_name}/${encodeURIComponent(r.default_branch)}/${f.split('/').map(encodeURIComponent).join('/')}`); if (!x.ok) throw new Error(`Could not read ${r.name}/${f}: ${x.status}`); return x.text(); };
    for (const f of files.filter(f => names[f.split('/').pop()]).slice(0, 12)) {
      let deps = []; const text = await raw(f);
      try { deps = names[f.split('/').pop()](text); } catch { console.warn(`Skipped ${r.name}/${f}, it is not valid`); }
      for (const [n, , rule] of TOOLS) if (rule && deps.some(d => rule.test(d))) add(n);
    }
    // RAG built by hand has no telltale package: it needs both embedding or vector code and a README that says so.
    const readme = files.find(f => /^readme\.md$/i.test(f));
    if (readme && files.some(f => /(vector.?store|embeddings?|retriever)\.(py|ts|js)$/i.test(f)) && /\bRAG\b|retrieval.augmented/i.test(await raw(readme))) add('RAG');
  }));
  const tools = Object.entries(score).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([n]) => n);
  return tools.length >= 6 ? tools : [...tools, ...Object.entries(bytes).sort((a, b) => b[1] - a[1]).map(([n]) => n)];
}
module.exports = { findTech };
