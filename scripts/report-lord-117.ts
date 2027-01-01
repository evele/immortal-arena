// Pipe the baseline, quadratic and late --audit outputs as JSON lines.
export {};
type Audit = {
  personalCurve: string;
  investments: { choice: string; increase: number }[];
  resets: { level: number }[];
  rows: { progression: { warriors: { level: number }[] } }[];
};
const runs: Audit[] = (await Bun.stdin.text()).trim().split("\n").map(line => JSON.parse(line));
if (runs.map(r => r.personalCurve).join() !== "linear,quadratic,late") throw new Error("Expected linear, quadratic, late");
const data = runs.map(({ resets, investments, rows }) => {
  const levels = rows.flatMap(r => r.progression.warriors.map(w => w.level)).sort((a,b) => a-b);
  if (resets.length !== 180 || investments.length !== resets.at(-1)!.level - 1) throw new Error("Incomplete audit");
  return { resets, investments, max: levels.at(-1), hundred: levels.filter(l => l >= 100).length };
});

console.log(`<!doctype html>
<html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Lord 117 · Auditoría de temporada</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#121918;color:#eaece5;font:16px/1.5 system-ui}
main{max-width:1280px;margin:auto;padding:3vw}h1{font:clamp(30px,5vw,54px) Georgia;margin:.3em 0}
small,b,th{color:#eec37b}p{max-width:92ch;color:#c0cbc7}section{display:flex;flex-wrap:wrap;gap:10px}
article{background:#1d2927;padding:12px 20px;flex:auto;border-radius:6px}strong{display:block;font-size:24px}
select,button{font:inherit;background:#243331;color:inherit;border:1px solid #526260;border-radius:5px;padding:.45em .75em}
button{cursor:pointer}button[aria-pressed=true]{background:#eec37b;color:#121918}nav{display:flex;gap:6px;flex-wrap:wrap;margin-top:22px}
div{overflow:auto;max-height:62vh;border:1px solid #364540}table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}
th,td{padding:8px 12px;text-align:right;white-space:nowrap}th{position:sticky;top:0;background:#25302e;font-weight:600}
tr:nth-child(even){background:#192321}tr:hover{background:#344340}td:first-child{color:#8bdac3}td:last-child{color:#eec37b}
@media(max-width:650px){th,td{padding:7px;font-size:14px}}
</style><main>
<small>IMMORTAL ARENA · 400 LORDS · SEMILLA 1001 · 90 DÍAS</small>
<h1>Lord 117 · Entrenamiento y ejército</h1>
<label>Coste de subir de nivel del guerrero <select id="curve">
<option>Histórico · 300 L</option><option>Piloto · 300 L + 6 (L − 1)²</option>
<option>Desde 50 · 300 L + 12 máx(0, L − 50)²</option></select></label>
<p>Cada opción es una temporada completa. L es el nivel personal antes de subir. El plan del Lord repite entrenamiento, plaza, entrenamiento, ataque, entrenamiento, entrenamiento, plaza y salario.</p>
<section id="cards"></section><p id="summary"></p>
<nav><button>Días</button><button>Resets</button><button>Inversiones</button><button>Oro diario</button></nav>
<p id="note"></p><div><table></table></div>
<p id="balance"></p>
<small>Créditos y oro comprobados en los 180 cierres de cada temporada. Los torneos no afectan estos saldos.</small></main>
<script>
const data=${JSON.stringify(data)};
const el=id=>document.getElementById(id), fmt=n=>typeof n==='number'?n.toLocaleString('es-AR'):n;
let tab=0;
function render(){
 const {resets,investments,max,hundred}=data[el('curve').selectedIndex],end=resets.at(-1);
 const training=investments.filter(i=>i.choice==='T');
 el('cards').innerHTML=[['Nivel del Lord',end.level],['Guerreros',end.owned],['Cupo final / 12 h',end.allowance],['Sesiones usadas',end.used],['Oro final',end.gold]].map(([k,v])=>'<article>'+k+'<strong>'+fmt(v)+'</strong></article>').join('');
 el('summary').innerHTML='<b>5 iniciales + '+training.reduce((n,r)=>n+r.increase,0)+' por '+training.length+' puntos = '+end.allowance+' por reset.</b> Cada punto suma tantos créditos permanentes como guerreros posee el Lord en ese momento. En toda la población, '+hundred+' guerreros terminaron en nivel 100 o más. Máximo: '+max+'.';
 document.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===tab));
 const period=r=>r.day+(r.from?' · 2':' · 1');
 let cols,rows;
 if(tab===2){
  el('note').textContent='Un punto por subida. Guerreros y oro antes de comprar; plazas y cupo tras invertir. El nuevo cupo rige desde el próximo reset.';
  cols=['Día · reset','Nivel Lord','Inversión','Guerreros','Plazas','Aumento','Cupo / 12 h','Oro'];
  rows=investments.map(r=>[period(r),r.level,({T:'Entrenamiento',W:'Plaza',A:'Ataque',S:'Salario'})[r.choice],r.owned,r.slots,r.increase,r.allowance,r.gold]);
 } else {
  const cash=tab===3,half=tab===1;
  el('note').textContent=cash?'Flujos de oro del día. Saldo inicial: 750. El primer guerrero está incluido en las compras.':'Cupo al cierre para el próximo reset. Recibidos y usados son movimientos del periodo; reserva es el saldo que pasa al siguiente. El Berserker tiene nivel personal propio.';
  cols=cash?['Día','Salario','PvP','Entrenar','Reventa','− Guerreros','− Equipo','− Curación','Saldo']: [half?'Día · reset':'Día','Nivel Lord','Guerreros / plazas','Cupo / 12 h','Recibidos','Usados','Reserva','Vencidos','Nivel Berserker','Oro'];
  let prev={};rows=resets.filter(r=>half||r.from===720).map(r=>{
   const diff=k=>r[k]-(prev[k]??0);
   const line=cash?[r.day,...['salary','pvp','training','resale','recruits','equipment','healing'].map(diff),r.gold]:
    [half?period(r):r.day,r.level,r.owned+' / '+r.slots,r.allowance,diff('issued'),diff('used'),r.bank,diff('expired'),r.berserker||'—',r.gold];
   prev=r;return line;
  });
 }
 const cells=(xs,t)=>'<tr>'+xs.map(v=>'<'+t+'>'+fmt(v)+'</'+t+'>').join('')+'</tr>';
 document.querySelector('table').innerHTML='<thead>'+cells(cols,'th')+'</thead><tbody>'+rows.map(r=>cells(r,'td')).join('')+'</tbody>';
 document.querySelector('div').scrollTo(0,0);
 el('balance').textContent='Oro: 750 iniciales + '+fmt(end.salary)+' salario + '+fmt(end.pvp)+' PvP + '+fmt(end.training)+' entrenamiento + '+fmt(end.resale)+' reventa − '+fmt(end.recruits)+' guerreros − '+fmt(end.equipment)+' equipo − '+fmt(end.healing)+' curaciones = '+fmt(end.gold)+'.';
}
el('curve').onchange=render;document.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{tab=i;render()});render();
</script></html>`);
