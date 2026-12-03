/* small pure helpers: dom, dates, escaping, icons */
export const $=s=>document.querySelector(s),pad=n=>String(n).padStart(2,"0");
export const key=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,parse=s=>{const[y,m,d]=s.split("-");return new Date(+y,m-1,+d)},today=()=>key(new Date());
export const fd=d=>d.toLocaleDateString("en",{weekday:"short",month:"short",day:"numeric"}),fm=d=>d.toLocaleDateString("en",{month:"long",year:"numeric"});
export const startOf=b=>b.s||key(new Date(b.t));
export const esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const P={plus:"M12 5v14M5 12h14",minus:"M5 12h14",gear:"M4 7h9M19 7h1M4 17h1M11 17h9M13.4 7a2.6 2.6 0 105.2 0 2.6 2.6 0 10-5.2 0M5.4 17a2.6 2.6 0 105.2 0 2.6 2.6 0 10-5.2 0",chart:"M5 20V11M12 20V4M19 20v-6",edit:"M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4",trash:"M5 7h14M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3",back:"M14.5 5.5L8 12l6.5 6.5",l:"M14.5 6L8.5 12l6 6",r:"M9.5 6l6 6-6 6",x:"M6 6l12 12M18 6L6 18",img:"M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9.5h.01",cal:"M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",check:"M5 12.5l4.5 4.5L19 7.5",book:"M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11",flag:"M5 21V4M5 4h11l-2.5 4 2.5 4H5",out:"M10 5H6a1 1 0 00-1 1v12a1 1 0 001 1h4M15 8l4 4-4 4M19 12H9"};
export const ic=n=>`<svg class="i" viewBox="0 0 24 24"><path d="${P[n]}"/></svg>`;
