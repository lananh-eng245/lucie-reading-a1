// Hình vẽ: chú cáo, phong cảnh 7 chặng, biểu tượng
window.ART=(()=>{
const S=[
 {sky:['#ffd9a8','#ff9f7d'],sun:['#fff1c4',250,190,62],far:'#e58a76',mid:'#b9626b',near:'#7c3f5d',edge:'#a35a6b'},
 {sky:['#bfe7fb','#7cc6ee'],sun:['#fff6cf',330,110,46],far:'#7fb9c9',mid:'#4d9c93',near:'#2b7468',edge:'#5fb39c'},
 {sky:['#fff0a6','#ffd447'],sun:['#ffffff',600,80,50],far:'#e9a73c',mid:'#d17c26',near:'#9c4f1c',edge:'#f0a04b'},
 {sky:['#c4f0e2','#5cc7b2'],sun:['#fffbd6',820,100,44],far:'#3fa79a',mid:'#24837d',near:'#125a5c',edge:'#3da397'},
 {sky:['#ffc08a','#ee5f4d'],sun:['#ffe6a8',930,190,66],far:'#c74a52',mid:'#8f3354',near:'#53214a',edge:'#b8495f'},
 {sky:['#23265f','#4a4796'],sun:['#fdf3cf',940,80,38],far:'#34357c',mid:'#25265f',near:'#161840',edge:'#4d4f9d'},
 {sky:['#2a1248','#7a3b86'],sun:['#ffd9a8',870,105,56],far:'#54286f',mid:'#3a1a55',near:'#211036',edge:'#7a4a93'},
 {sky:['#d6efff','#ffd6e6'],sun:['#fff3b8',940,90,50],far:'#bfe3a8',mid:'#92cf86',near:'#5fae6a',edge:'#b4e09f'}];
const cloud=(x,y,s,o)=>`<path transform="translate(${x} ${y}) scale(${s})" opacity="${o}" fill="#fff" d="M0 40h150a24 24 0 0 0 0-48 36 36 0 0 0-62-20 30 30 0 0 0-50 14A28 28 0 0 0 0 40z"/>`;
const tree=(x,y,s,c,e)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 0h10v-40h-10z" fill="#4a2a2f"/><path d="M0-130c30 22 40 60 26 86-10 14-42 14-52 0-14-26-4-64 26-86z" fill="${c}"/><path d="M0-130c30 22 40 60 26 86-5 7-16 10-26 10 16-30 14-64 0-96z" fill="${e}"/></g>`;
const extra=[
 c=>[60,130,420,760,1010,1120].map((x,i)=>`<g transform="translate(${x} ${372+i%3*8})"><path d="M0 0v-26" stroke="#ffd9a8" stroke-width="3"/><circle cy="-30" r="9" fill="${i%2?'#ffd447':'#fff1e0'}"/><circle cy="-30" r="3.5" fill="#d8542e"/></g>`).join(''),
 c=>[700,790,880].map((x,i)=>`<g transform="translate(${x} ${300-i*4})"><path d="M0 0h62v-46h-62z" fill="${['#fff4dc','#ffd9bd','#fff'][i]}"/><path d="M42 0h20v-46h-20z" fill="#20233f" opacity=".12"/><path d="M-8-46h78L31-78z" fill="#d8542e"/><path d="M22 0h16v-24h-16z" fill="#7a3b2a"/></g>`).join(''),
 c=>`<g transform="translate(860 292)"><path d="M0 0h130v-70h-130z" fill="#fff8e0"/><path d="M90 0h40v-70h-40z" fill="#9c4f1c" opacity=".25"/><path d="M-14-70h158l-22-34h-114z" fill="#b5381c"/><path d="M18-52h26v28h-26zM56-52h26v28h-26z" fill="#5cb8d6"/></g>`,
 c=>`<path d="M640 330c110-26 300-26 420 0-90 34-330 34-420 0z" fill="#d9fbf1"/><path d="M700 330c80-12 200-12 290 0" stroke="#5cc7b2" stroke-width="5" fill="none"/><path d="M820 322h70l-12 14h-46zM850 318v-60l34 52z" fill="#f0692c"/>`,
 c=>`<g fill="none" stroke="#3a1638" stroke-width="7"><path d="M560 312h520" stroke-width="12"/><path d="M660 330v-150M960 330v-150" stroke-width="13"/><path d="M560 300q60-20 100-116 150 190 300 0 40 96 120 116"/>${[700,740,780,820,860,900].map((x,i)=>`<path stroke-width="3" d="M${x} 308V${[232,262,276,276,262,232][i]}"/>`).join('')}</g>`,
 c=>[[90,60],[210,130],[330,50],[470,110],[610,40],[720,130],[800,60],[1050,150],[1130,60],[400,170],[560,180]].map(([x,y],i)=>`<path transform="translate(${x} ${y}) scale(${.6+i%3*.3})" fill="#fff6cf" d="M0-10l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>`).join('')];
extra.push(c=>extra[5](c)+`<ellipse cx="870" cy="105" rx="98" ry="20" transform="rotate(-14 870 105)" fill="none" stroke="#ff9f7d" stroke-width="9"/><g transform="translate(420 130) rotate(38)"><path d="M-16 46l-20 26v-40l12-18zM16 46l20 26v-40l-12-18z" fill="#d8542e"/><path d="M0-60c26 24 30 70 18 108h-36c-12-38-8-84 18-108z" fill="#fff8ee"/><circle cy="-6" r="11" fill="#5cb8d6"/><path d="M-12 50h24L0 86z" fill="#ffd447"/></g>`);
extra.push(c=>`<g fill="none" stroke-width="16">${['#f0692c','#ffd447','#5cb85c','#4aa8e8','#b08ae8'].map((f,i)=>`<path stroke="${f}" d="M${560+i*16} 330a${200-i*16} ${200-i*16} 0 0 1 ${400-i*32} 0"/>`).join('')}</g>`+[[330,120,'#e8472f'],[400,80,'#ffc02e'],[460,140,'#4aa8e8']].map(([x,y,f])=>`<path d="M${x} ${y+34}Q${x+10} ${y+90} ${395} 300" stroke="#8a7a8a" stroke-width="3" fill="none"/><ellipse cx="${x}" cy="${y}" rx="28" ry="35" fill="${f}"/><ellipse cx="${x-9}" cy="${y-12}" rx="6" ry="10" fill="#fff" opacity=".6"/>`).join(''));
const fox=(o='')=>`<g ${o}><path d="M150 236c52 8 88-22 78-66-4-20-22-28-34-18 4 26-14 44-44 48z" fill="#d9531c"/><path d="M228 170c-4-20-22-28-34-18 3 14-1 26-10 34 16 4 36 0 44-16z" fill="#fff1de"/>
<path d="M60 244c-6-60 14-110 50-110s58 50 52 110z" fill="#f0692c"/><path d="M118 134c32 8 50 56 44 110h-34c8-40 6-80-10-110z" fill="#cf4d18"/><path d="M84 244c-4-46 8-82 27-82s30 36 27 82z" fill="#fff1de"/>
<path d="M50 34l12 52 34-22zM172 34l-12 52-34-22z" fill="#cf4d18"/><path d="M58 48l8 30 18-12zM164 48l-8 30-18-12z" fill="#3a1c2a"/>
<path d="M111 56c42 0 66 24 64 50-2 28-34 50-64 50s-62-22-64-50c-2-26 22-50 64-50z" fill="#f0692c"/><path d="M111 156c-28 0-56-18-63-42 20-6 44 4 63 20 19-16 43-26 63-20-7 24-35 42-63 42z" fill="#fff1de"/><path d="M175 106c-1 28-34 50-64 50 26-10 44-26 50-44z" fill="#e9cfb5"/>
<path d="M76 104q9 9 18 0M128 104q9 9 18 0" fill="none" stroke="#2b1a2e" stroke-width="5" stroke-linecap="round"/><path d="M101 128h20l-10 11z" fill="#2b1a2e"/>
<g fill="none" stroke="#2b50d8" stroke-width="4"><circle cx="85" cy="103" r="18"/><circle cx="137" cy="103" r="18"/><path d="M103 101q8-6 16 0"/></g>
<path d="M111 196l-66-16v58l66 14 66-14v-58z" fill="#2b50d8"/><path d="M111 192q-32-22-60-14v52q30-6 60 14z" fill="#fffdf4"/><path d="M111 192q32-22 60-14v52q-30-6-60 14z" fill="#e9e4d2"/><path d="M62 192q22-2 38 8M62 204q22-2 38 8M122 200q16-10 38-8M122 212q16-10 38-8" stroke="#a9a28d" stroke-width="3" fill="none"/>
<ellipse cx="50" cy="214" rx="13" ry="16" fill="#3a1c2a"/><ellipse cx="172" cy="214" rx="13" ry="16" fill="#3a1c2a"/></g>`;
let n=0;
const scene=(i,hero)=>{const c=S[i],g='g'+n++;return `<svg viewBox="0 0 1200 420" preserveAspectRatio="${hero?'xMaxYMax':'xM'+(i<2?'id':'ax')+'YMax'} slice" aria-hidden="true"><defs><linearGradient id="${g}" x2="0" y2="1"><stop stop-color="${c.sky[0]}"/><stop offset="1" stop-color="${c.sky[1]}"/></linearGradient></defs><path fill="url(#${g})" d="M0-400h1200v820H0z"/>
${hero?`<circle cx="700" cy="215" r="100" fill="#ffe7b8" opacity=".5"/><circle cx="700" cy="215" r="68" fill="#fff5d6"/>`:`<circle cx="${c.sun[1]}" cy="${c.sun[2]}" r="${c.sun[3]*1.5}" fill="${c.sun[0]}" opacity=".35"/><circle cx="${c.sun[1]}" cy="${c.sun[2]}" r="${c.sun[3]}" fill="${c.sun[0]}"/>`}
${i<4?cloud(120,120,.8,.6)+cloud(980,90,.9,.7):''}
<path fill="${c.far}" d="M0 270C160 190 300 200 470 250s300-70 460-30 200 40 270 10v200H0z"/>
<path fill="${c.mid}" d="M0 320c200-70 420-60 620-10s400-50 580-20v140H0z"/><path fill="${c.edge}" d="M0 320c200-70 420-60 620-10s400-50 580-20v10c-180-30-380 70-580 20S200 260 0 330z"/>
${tree(180,318,.8,c.edge,c.near)+tree(250,310,1,c.edge,c.near)+tree(500,318,.7,c.edge,c.near)+tree(1130,320,1,c.edge,c.near)}
${i===7&&hero?`<g transform="translate(200 0)">${extra[7](c).split('</g>')[0]}</g></g>`:i?extra[i](c):''}
<path fill="${c.near}" d="M0 380c260-50 480-10 700 0s360-30 500-20v70H0z"/>${i?'':extra[0](c)}
${hero?`<ellipse cx="960" cy="392" rx="120" ry="12" fill="#20122a" opacity=".35"/>`+fox('transform="translate(815 96) scale(1.2)"'):''}</svg>`};
const I=(d,v='0 0 24 24')=>`<svg viewBox="${v}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
return{scene,fox:()=>`<svg viewBox="30 20 210 240" aria-hidden="true">${fox()}</svg>`,
star:on=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="${on?'#f2a900':'#9a9aa855'}" stroke="${on?'#b87400':'#9a9aa8'}" stroke-width="1" d="M12 2l3 6.6 7 .8-5.200 4.800 1.400 7L12 17.700 5.800 21.200l1.400-7L2 9.400l7-.8z"/></svg>`,
ic:{voc:I('<rect x="3" y="6" width="13" height="15" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v12M7 12h5M7 16h3"/>'),
pat:I('<path d="M4 5h16v11H11l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>'),wri:I('<path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4"/>'),
ord:I('<rect x="3" y="4" width="8" height="6" rx="1.500"/><rect x="14" y="4" width="7" height="6" rx="1.500"/><rect x="3" y="14" width="6" height="6" rx="1.500"/><rect x="12" y="14" width="9" height="6" rx="1.500"/>'),
read:I('<path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>'),
say:I('<path d="M4 9h4l5-4v14l-5-4H4zM17 9a4 4 0 0 1 0 6M19.500 6.500a8 8 0 0 1 0 11"/>'),stop:I('<rect x="6" y="6" width="12" height="12" rx="2"/>'),x:I('<path d="M5 5l14 14M19 5L5 19"/>'),unlock:I('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.600-1.700"/>'),lock:I('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
fire:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#f0692c" d="M12 2c1 5 7 7 7 13a7 7 0 0 1-14 0c0-3 1.500-5 3-6 0 2 1 3 2 3 1-3 0-6 2-10z"/><path fill="#ffd447" d="M12 13c.5 2 3 3 3 5.500a3 3 0 0 1-6 0c0-2 2-3 3-5.500z"/></svg>'}}
})();
