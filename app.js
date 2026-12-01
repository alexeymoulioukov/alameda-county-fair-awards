// Alameda County Fair — Student Awards Lookup
// Data source: Google Sheet (published / anyone-with-link can view)
// Falls back to demo data in data/sample.json when SHEET_ID is blank.

const cfg = window.FAIR_CONFIG || {};
document.getElementById('fairName').textContent = cfg.FAIR_NAME || 'Alameda County Fair';
document.getElementById('fairSubtitle').textContent = `${cfg.FAIR_SUBTITLE || 'Student Awards Lookup'} ${cfg.FAIR_YEAR ? '• ' + cfg.FAIR_YEAR : ''}`;

let allRows = [];      // one row per award
let lastMatches = [];  // grouped students from last search

// ---------- helpers ----------
const norm = s => (s || '').toString().trim().toLowerCase();
const cleanGrade = s => norm(s).replace('grade','').trim();

function driveToDirect(url){
  if(!url) return '';
  url = url.trim();
  // Google Drive share link -> direct image
  let m = url.match(/drive\.google\.com\/file\/d\/([^/]+)/);
  if(m) return `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1200`;
  m = url.match(/[?&]id=([a-zA-Z0-9_-]{20,})/);
  if(url.includes('drive.google.com') && m) return `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1200`;
  return url;
}

function placingClass(p){
  p = norm(p);
  if(p.includes('1') || p.includes('first') || p.includes('grand') || p.includes('best')) return 'p1';
  if(p.includes('2') || p.includes('second') || p.includes('reserve')) return 'p2';
  if(p.includes('3') || p.includes('third')) return 'p3';
  return 'p-other';
}

// Flexible header mapping — works with slightly different column names
function mapRow(r){
  const get = (...names) => {
    for(const n of names){
      const k = Object.keys(r).find(k => norm(k) === norm(n));
      if(k && r[k] !== undefined && r[k] !== '') return r[k].toString().trim();
    }
    return '';
  };
  return {
    studentId: get('StudentID','Student ID','ID'),
    firstName: get('FirstName','First Name','First'),
    lastName: get('LastName','Last Name','Last'),
    grade: get('Grade','Grade Level'),
    school: get('School','School Name'),
    category: get('Category','Class','Division','Department'),
    projectTitle: get('ProjectTitle','Project Title','Project','Entry Title','Title'),
    placing: get('Placing','Place','Award','Result'),
    awardTitle: get('AwardTitle','Award Title','Ribbon'),
    imageUrl: driveToDirect(get('ImageURL','Image URL','Image','PhotoURL','Photo URL','Photo','Picture')),
  };
}

function studentKey(r){
  return r.studentId ? `id:${norm(r.studentId)}` :
    `${norm(r.lastName)}|${norm(r.firstName)}|${cleanGrade(r.grade)}|${norm(r.school)}`;
}

// ---------- data loading ----------
async function loadData(){
  const status = document.getElementById('statusMsg');
  if(!cfg.SHEET_ID){
    document.getElementById('demoNote').textContent = 'Demo mode — add your Google Sheet ID in config.js to go live.';
    const res = await fetch('data/sample.json');
    const raw = await res.json();
    allRows = raw.map(mapRow).filter(r => r.lastName);
    return;
  }
  status.textContent = 'Loading awards…';
  // gviz JSON endpoint — sheet must be shared "Anyone with the link can view"
  const url = `https://docs.google.com/spreadsheets/d/${cfg.SHEET_ID}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(cfg.SHEET_NAME || 'Sheet1')}`;
  const res = await fetch(url);
  if(!res.ok) throw new Error('Could not load spreadsheet. Check SHEET_ID and sharing settings.');
  const text = await res.text();
  const json = JSON.parse(text.substring(text.indexOf('{'), text.lastIndexOf('}')+1));
  const cols = json.table.cols.map(c => (c.label || '').trim());
  const rows = json.table.rows.map(row => {
    const obj = {};
    (row.c || []).forEach((cell,i)=>{ obj[cols[i] || `col${i}`] = cell ? (cell.f ?? cell.v ?? '') : ''; });
    return obj;
  });
  allRows = rows.map(mapRow).filter(r => r.lastName);
  status.textContent = '';
}

function groupStudents(rows){
  const map = new Map();
  rows.forEach(r=>{
    const k = studentKey(r);
    if(!map.has(k)) map.set(k,{key:k, firstName:r.firstName, lastName:r.lastName, grade:r.grade, school:r.school, awards:[]});
    map.get(k).awards.push(r);
  });
  return [...map.values()].sort((a,b)=> a.lastName.localeCompare(b.lastName) || a.firstName.localeCompare(b.firstName));
}

// ---------- search ----------
document.getElementById('searchForm').addEventListener('submit', async (e)=>{
  e.preventDefault();
  const btn = document.getElementById('searchBtn');
  const status = document.getElementById('statusMsg');
  const last = norm(document.getElementById('lastName').value);
  const initial = norm(document.getElementById('firstInitial').value).charAt(0);
  const grade = cleanGrade(document.getElementById('grade').value);
  if(!last) return;

  try{
    btn.disabled = true;
    if(!allRows.length) await loadData();
  }catch(err){
    status.textContent = err.message;
    btn.disabled = false;
    return;
  } finally { btn.disabled = false; }

  const matches = allRows.filter(r =>
    norm(r.lastName) === last &&
    (!initial || norm(r.firstName).startsWith(initial)) &&
    (!grade || cleanGrade(r.grade) === grade)
  );

  lastMatches = groupStudents(matches);
  renderResults(lastMatches);
});

function renderResults(students){
  const section = document.getElementById('resultsSection');
  const list = document.getElementById('resultsList');
  const no = document.getElementById('noResults');
  section.classList.remove('hidden');
  document.getElementById('resultsTitle').textContent =
    students.length ? `${students.length} matching student${students.length>1?'s':''}` : 'Matching Students';
  no.classList.toggle('hidden', students.length>0);
  list.innerHTML = students.map((s,i)=>`
    <button class="student-card" data-idx="${i}">
      <span><strong>${escapeHtml(s.firstName)} ${escapeHtml(s.lastName)}</strong>
      <small>${s.grade ? 'Grade '+escapeHtml(s.grade) : ''}${s.school ? ' • '+escapeHtml(s.school) : ''}</small></span>
      <span class="award-count">${s.awards.length} award${s.awards.length>1?'s':''}</span>
    </button>`).join('');
  list.querySelectorAll('.student-card').forEach(el=>{
    el.addEventListener('click', ()=> showStudent(lastMatches[+el.dataset.idx]));
  });
  section.scrollIntoView({behavior:'smooth', block:'start'});
}

function showStudent(s){
  if(!s) return;
  document.getElementById('searchView').classList.add('hidden');
  document.getElementById('detailView').classList.remove('hidden');
  document.getElementById('studentName').textContent = `${s.firstName} ${s.lastName}`;
  document.getElementById('studentMeta').textContent = [s.grade && `Grade ${s.grade}`, s.school].filter(Boolean).join(' • ');
  document.getElementById('studentSummary').textContent = `🏆 ${s.awards.length} award${s.awards.length>1?'s':''} won at the fair`;

  document.getElementById('gallery').innerHTML = s.awards.map(a=>`
    <article class="award-card">
      ${a.imageUrl ? `<img src="${escapeHtml(a.imageUrl)}" alt="${escapeHtml(a.projectTitle || a.category || 'Award photo')}" loading="lazy" data-full="${escapeHtml(a.imageUrl)}" data-caption="${escapeHtml((a.placing+' — '+(a.projectTitle||a.category||'')).trim())}">`
                     : `<div style="height:220px;display:grid;place-items:center;font-size:48px;background:#e8eef5">🏆</div>`}
      <div class="award-body">
        ${a.placing ? `<span class="placing ${placingClass(a.placing)}">${escapeHtml(a.placing)}</span>` : ''}
        <h4>${escapeHtml(a.projectTitle || a.category || 'Award')}</h4>
        ${a.category && a.projectTitle ? `<p>${escapeHtml(a.category)}</p>` : ''}
        ${a.awardTitle ? `<p>${escapeHtml(a.awardTitle)}</p>` : ''}
      </div>
    </article>`).join('');

  document.querySelectorAll('#gallery img').forEach(img=>{
    img.addEventListener('click', ()=>{
      document.getElementById('lightboxImg').src = img.dataset.full;
      document.getElementById('lightboxCaption').textContent = img.dataset.caption;
      document.getElementById('lightbox').classList.remove('hidden');
    });
    img.addEventListener('error', ()=>{ img.style.display='none'; });
  });
  window.scrollTo({top:0, behavior:'smooth'});
}

document.getElementById('backBtn').addEventListener('click', ()=>{
  document.getElementById('detailView').classList.add('hidden');
  document.getElementById('searchView').classList.remove('hidden');
});
document.getElementById('lightboxClose').addEventListener('click', ()=> document.getElementById('lightbox').classList.add('hidden'));
document.getElementById('lightbox').addEventListener('click', (e)=>{ if(e.target.id==='lightbox') e.currentTarget.classList.add('hidden'); });

function escapeHtml(s){ return (s||'').toString().replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

// Preload data so search feels instant at the fair (busy Wi-Fi)
loadData().catch(()=>{});
