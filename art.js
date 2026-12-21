/* 界面图标和物品示意图。颜色由描述中的主色决定。 */
function icon(name,size=18){
 const parts={
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
 time:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
 find:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
 right:'<path d="m9 5 7 7-7 7"/>', arrow:'<path d="M3 12h17m-6-6 6 6-6 6"/>',
 list:'<path d="M4 6h2m4 0h10M4 12h2m4 0h10M4 18h2m4 0h10"/>',
 check:'<path d="m4 12 5 5L20 6"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',
 light:'<path d="M9 18h6M9 21h6M9 15c0-3-4-3-4-8a7 7 0 0 1 14 0c0 5-4 5-4 8Z"/>',
 sparkle:'<path d="m10 4 2.4 6.6L19 13l-6.6 2.4L10 22l-2.4-6.6L1 13l6.6-2.4ZM19 2v6m-3-3h6"/>'
 };
 return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${parts[name]}</svg>`
}
function objectArt(type,color,n=''){
 const c=({蓝:'#588ec9',白:'#fffef8',黑:'#45555f',绿:'#70b99b',灰:'#9da9b1',棕:'#ba7e4f',粉:'#f391a7',紫:'#a698de',银:'#c9d7d8',红:'#ec7661',黄:'#ffca55',橙:'#f59e42',金:'#dfb352'})[color]||'#ffc566';
 const inks={
 水杯:`<g transform="rotate(10 50 50)"><rect x="32" y="23" width="36" height="65" rx="10" fill="${c}"/><path d="M34 32h31v7H34z" fill="#183b44" opacity=".16" stroke="none"/><path d="M38 45v29" stroke="white" opacity=".48" stroke-width="4"/><path d="M43 18v-4a6 6 0 0 1 6-6h6a6 6 0 0 1 6 6v5" fill="none" stroke-width="4"/><rect x="30" y="17" width="40" height="16" rx="5" fill="${c}"/><path d="M36 23h20" stroke="white" opacity=".55"/>${n==='S01'?'<g fill="#ffd094"><circle cx="44" cy="52" r="4"/><circle cx="57" cy="52" r="4"/><ellipse cx="50.5" cy="58" rx="10" ry="9"/><path d="M47 56v1m7-1v1m-4 4h1"/></g>':n==='S03'?'<path d="M43 58q-10-9 2-9 5-14 10 0 12 0 2 9 3 14-7 5-10 9-7-5" fill="#ffc555"/>':'<path d="M51 50h10M55 58h6M51 66h10" stroke="white"/>'}</g>`,
 雨伞:`<g transform="rotate(18 50 50)"><path d="M50 8v74q0 14-12 6l-2-4" fill="none" stroke-width="4"/><path d="M8 51a42 38 0 0 1 84 0q-10-10-21 0-10-10-21 0-10-10-21 0-10-10-21 0Z" fill="${c}"/><path d="M29 51Q31 22 50 13 69 22 71 51Q61 40 50 51 39 40 29 51" fill="#fff" fill-opacity=".27"/></g>`,
 钥匙:`<g transform="rotate(22 50 50)"><path d="M58 28l19 38-9 4 3 7-9 3-14-42" fill="#e2a14b"/><path d="M33 43a16 16 0 1 1 16 0v44H35V73h-7v-8h7z" fill="${c}"/><circle cx="41" cy="26" r="5" fill="white"/><path d="M41 26a15 15 0 1 1 23 4" stroke-width="4" fill="none"/><path d="M43 52v27"/></g>`,
 耳机:`<path d="M15 53v-6a35 35 0 1 1 70 0v7" fill="none" stroke-width="9"/><path d="M15 53v-6a35 35 0 1 1 70 0v7" fill="none" stroke="${c}" stroke-width="4"/><rect x="9" y="45" width="25" height="37" rx="10" fill="${c}"/><rect x="66" y="45" width="25" height="37" rx="10" fill="${c}"/><path d="M24 48v31m51 0V48"/>`,
 背包:`<path d="M40 22V13Q50 4 60 13V22" fill="none" stroke-width="5"/><rect x="18" y="17" width="64" height="72" rx="20" fill="${c}"/><rect x="29" y="52" width="42" height="27" rx="8" fill="#fff" fill-opacity=".42"/><path d="M30 61h40M38 61v6"/><path d="m50 26 10 9-10 9-10-9z" fill="#ffc660"/>`,
 本子:`<g transform="rotate(14 50 50)"><rect x="20" y="16" width="58" height="74" rx="6" fill="white"/><rect x="20" y="10" width="58" height="72" rx="6" fill="${c}"/><path d="M31 10v72"/><rect x="40" y="29" width="29" height="16" rx="2" fill="#fffff2"/><path d="M46 37h16"/><path d="M55 82v12l5-5 5 5V82" fill="#ffad43"/></g>`};
 return `<svg viewBox="0 0 100 100" fill="none" aria-hidden="true"><ellipse cx="50" cy="90" rx="31" ry="5" fill="#284c49" opacity=".10"/><g stroke="#243f45" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${inks[type]||`<path d="M12 25h76v54H12z" fill="${c}"/><path d="M12 39h76M39 25h22v27l-11-7-11 7z" fill="#fff1bd"/>`}</g></svg>`;
}
function banner(){
 return `<div class="art" aria-hidden="true"><svg viewBox="0 0 420 136"><path d="M3 97C64 117 66-7 148 45S209 139 301 79 424 20 425 25" fill="none" stroke="#7dbdab" stroke-width="2" stroke-dasharray="5 6"/><path d="m65 22 4 10 10 4-10 4-4 10-4-10-10-4 10-4M360 79l4 11 11 4-11 4-4 11-4-11-11-4 11-4" fill="#f6ae35"/><g transform="translate(288 13) rotate(18)"><circle cx="35" cy="35" r="30" fill="#f9fffa" fill-opacity=".7" stroke="#163e36" stroke-width="8"/><path d="M17 33q1-10 12-14" stroke="#80c5b2" stroke-width="4" stroke-linecap="round" fill="none"/><path d="m56 56 31 31" stroke="#163e36" stroke-width="12" stroke-linecap="round"/><path d="m64 64 21 21" stroke="#ffac41" stroke-linecap="round" stroke-width="10"/></g></svg><i>${objectArt('本子','黄')}</i><i>${objectArt('水杯','蓝','S01')}</i><i>${objectArt('钥匙','银')}</i></div>`;
}
