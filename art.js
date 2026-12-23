/* Iconos y personajes originales de Bali Bank. */
const strokes = {
 home:'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
 list:'M9 5H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-4M9 3h6v4H9zM8 14l3 3 5-6',
 gear:'M10 2h4l.6 2.4 2 .9 2.2-1.1 2.1 3.4-1.8 1.8.2 2 .1 1.2 1.8 1.7-2 3.8-2.7-.7-1.9 1.3L14 22h-4l-.6-3.3-2-1.2-2.5.8-2.1-3.6 1.8-2.1V9.5L3 7.7l2-3.5 2.5 1L9.4 4zM15.5 11.6a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 timer:'M20.5 13.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0M10 2h4m-2 0v3m6 2.5L20 5m-8 8.5 3-4',
 history:'M3 11a9 9 0 1 1 1.6 6M3 4v7h6m3-4v5l3 2',
 chart:'M4 20v-7h3v7zm6.5 0V4h3v16zm6.5 0V9h3v11z',
 plus:'M12 5v14M5 12h14', minus:'M5 12h14', close:'M6 6l12 12M18 6 6 18', right:'m9 6 6 6-6 6',
 back:'M20 12H4m7-7-7 7 7 7', check:'m4 12 5 5 11-11', play:'M7 4v16l13-8Z', stop:'M5 5h14v14H5Z',pause:'M8 5v14m8-14v14',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0M16 16l5 5',
 edit:'m4 15-1 6 6-1L21 8q1-1 0-2l-3-3q-1-1-2 0ZM13 6l5 5',
 down:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5', up:'M12 15V3m-5 5 5-5 5 5M4 16v5h16v-5',
 star:'m12 2 3.1 6.3L22 9.4l-5 4.9 1.2 6.9L12 18l-6.2 3.2L7 14.3 2 9.4l6.9-1.1Z',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M8 3v4m8-4v4M3 10h18m-13 5h2m4 0h2',
 wallet:'M20 8H5a2 2 0 0 1 0-4h13v4M3 6v12a2 2 0 0 0 2 2h15V8m0 4h-5v4h5',
 sound:'M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6m3-9q6 6 0 12',
 display:'M2 5h20v13H2zm6 16h8m-4-3v3',
 undo:'M3 11h12a5 5 0 0 1 0 10h-3M9 5l-6 6 6 6',
 heart:'M12 21 4 13C-3 5 7 0 12 7c5-7 15-2 8 6Z',
 book:'M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1ZM12 6v14',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1m0-14-1 1M6 18l-1 1',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.3'
};
function icon(k,n=21){return '<svg class="ico" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+strokes[k]+'"/></svg>'}
const coin='<img class="coin" src="./coin.svg" alt="">';
const pets=['Gato','Pingüino','Conejo','Panda','Oso','Rana','Zorro','Koala'];
function avatar(i) {
 const color=['#ffaf56','#28588a','#fffaf6','#fff','#ba7548','#88de88','#ff8854','#a2b3c9'][i];
 const ear=[['#ffb456','#f57866'],['',''],['#fffaf6','#ff9eb2'],['#39384f','#56506e'],['#a9613d','#ffc38d'],['',''],['#ff9057','#65332a'],['#8fa6c3','#f3ccc9']][i];
 const pink=i===1||i===3?'#ff8b95':'#fc767c';
 const face=i===1?'<path fill="#f3fdff" d="M22 63Q18 34 39 38q7 1 11 8 5-9 13-8 17 0 15 25C91 90 8 90 22 63Z"/>':i===0?'<path fill="#fff5d8" d="M16 61Q25 57 41 68q9-9 18 0 15-11 25-7-3 25-34 25T16 61"/><path d="M40 30l2 5m8-7v9m10-7-2 5" stroke="#db772f" stroke-width="4" stroke-linecap="round"/>':i===6?'<path fill="#fff4dd" d="M16 52Q40 52 50 71 60 52 84 52 84 86 50 85T16 52"/>':i===4?'<ellipse cx="50" cy="68" rx="17" ry="14" fill="#ffdbab"/>':'';
 const side=[-1,1].map(d=>{
 const earShape=[0,6].includes(i)?'<path fill="'+ear[0]+'" d="M59 35q21-29 24-12l-2 32Z"/><path fill="'+ear[1]+'" d="m67 34 11-11-1 21Z"/>':i===1?'<ellipse fill="#21507e" cx="79" cy="71" rx="7" ry="14" transform="rotate(-25 79 71)"/>':i===2?'<ellipse cx="65" cy="34" rx="11" ry="25" fill="#fffaf6" transform="rotate(13 65 34)"/><ellipse cx="65" cy="34" rx="5.6" ry="18" fill="#ffaaba" transform="rotate(13 65 34)"/>':i===5?'<circle cx="69" cy="36" r="13" fill="#88de88"/>':'<circle cx="75" cy="35" r="15" fill="'+ear[0]+'"/><circle cx="75" cy="35" r="9" fill="'+ear[1]+'"/>';
 return '<g transform="translate('+(d<0?100:0)+' 0) scale('+d+' 1)">'+earShape+'</g>';
 }).join('');
 const eyes=[-1,1].map(d=>{
 const x=50+d*16, y=i===5?44:i===2?61:55;
 return (i===3?'<ellipse cx="'+x+'" cy="55" rx="10" ry="12" fill="#39384f"/>':'')+'<ellipse cx="'+(50+d*23)+'" cy="'+(y+10)+'" rx="6" ry="3.7" fill="'+pink+'" opacity=".65"/><ellipse cx="'+x+'" cy="'+y+'" rx="4.3" ry="5.6" fill="#2f2036"/><circle cx="'+(x-1.1)+'" cy="'+(y-2)+'" r="1.7" fill="white"/>';
 }).join('');
 const mouth=i===1?'<path fill="#ffad29" d="M42 63q8-11 16 0-7 11-16 0Z"/>':i===5?'<path d="M41 57q9 9 18 0" fill="none" stroke="#224746" stroke-width="3" stroke-linecap="round"/>':'<g transform="translate(0 '+(i===2?5:0)+')"><path d="M45 60Q50 57 55 60q-5 10-10 0" fill="'+(i===2?'#ee6d84':'#402539')+'"/><path d="M43 65q3 5 7 0 4 5 7 0" stroke="#402539" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>';
 return '<svg class="pet" aria-hidden="true" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="var(--pet)"/><ellipse cx="50" cy="84" rx="27" ry="4" fill="#352465" opacity=".12"/>'+side+'<ellipse cx="50" cy="'+(i===2?61:55)+'" rx="'+(i===1?30:35)+'" ry="'+(i===2?25:31)+'" fill="'+color+'"/>'+face+eyes+mouth+'<g fill="white"><path d="m13 34 2 5 5 2-5 2-2 5-2-5-5-2 5-2Zm71 36 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/></g></svg>';
}
