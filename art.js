const paths={
search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
plus:'M12 4v16M4 12h16',minus:'M4 12h16',x:'M6 6l12 12M18 6 6 18',arrow:'M4 12h16m-6-6 6 6-6 6',external:'M6 18 18 6M6 6h12v12',
filter:'M3 7h4m4 0h10M3 17h10m4 0h4M7 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6 2V5',home:'M2 11l10-8 10 8m-17-2v12h5v-7h4v7h5V9',gps:'M3 10 21 3 14 21 11 13Z',
fit:'M3 9V4h5m8 0h5v5m0 6v5h-5M8 20H3v-5M8 12h8m-4-4v8',heart:'M12 21 4.3 13.3C-2 7 6 0 12 6.5 18 0 26 7 19.7 13.3Z',
profile:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a8 6 0 0 1 16 0v2Z',checked:'M4 12l5 5L20 6',pin:'M12 22S4 14 4 10a8 8 0 0 1 16 0c0 4-8 12-8 12Zm3-12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
food:'M3 10h18A9 9 0 0 1 3 10ZM8 20h8M6 7q-1-1 0-2m5 2q-1-1 0-2M13 10l6-8m-2 8 5-5',
cafe:'M3 8h14v5a7 6 0 0 1-14 0ZM17 9h2a3 3 0 0 1 0 6h-2M3 21h16M7 5V3m5 2V3',
beach:'M2 12A10 10 0 0 1 21 6ZM8 10q-1-4 1-8 4 1 6 6M11 10l3 10M4 21h16',
bar:'M3 4h18l-9 10L3 4M7 8h10m-5 6v7m-5 0h10',
pool:'M5 14V6a3 3 0 0 1 6 0M13 14V6a3 3 0 0 1 6 0M5 9h8M5 13h8M2 17q2-2 5 0t5 0 5 0 5 0M2 21q2-2 5 0t5 0 5 0 5 0',
sport:'M2 9v6m3-9v12m3-9v6m8-6v6m3-9v12m3-9v6M8 12h8',
water:'M3 15h18l-4 5H7ZM12 3v12M9 4v8H3ZM12 3l8 9h-8',nature:'M12 22v-5m0-15L4 12h4l-5 6h18l-5-6h4Z',
culture:'M2 9l10-6 10 6H2ZM5 12v6m5-6v6m5-6v6m4-6v6M2 21h20',market:'M4 8h16l1 13H3ZM8 11V6a4 4 0 0 1 8 0v5',
social:'M12 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2 20v-2a6 4 0 0 1 12 0v2M16 5q6 3 0 6m1 3q5 1 5 6',
parking:'M8 20V4h5a5 5 0 0 1 0 10H8',sight:'M3 8h4l2-3h6l2 3h4v12H3Zm13 5a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
sun:'M2 17h20M6 20h12M6 14a6 6 0 0 1 12 0M12 2v3M4 6l2 2m14-2-2 2M2 12h1m18 0h1',
random:'M3 6h2q3 0 7 6t7 6h2m-3-3 3 3-3 3M3 18h2q2 0 4-3m6-6q2-3 4-3h2m-3-3 3 3-3 3',
route:'M6 17a2.5 2.5 0 1 1 0 5 2.5 2.5 0 1 1 0-5Zm12-15a2.5 2.5 0 1 1 0 5 2.5 2.5 0 1 1 0-5ZM8.5 20H17a4 4 0 0 0 0-8H7a4 4 0 0 1 0-8h8',
down:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',up:'M12 15V3m-5 5 5-5 5 5M4 16v5h16v-5',
star:'M12 2l3 6.5 7 1-5 5 1 7-6-3.5-6 3.5 1-7-5-5 7-1Z',
clock:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M12 6v6l4 2',
bike:'M8 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM22 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM5 17h7l4-9M19 17 15 4h-4M3 10h9l2 2'
};
function ic(k,n=21,fill=false){return '<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" stroke="currentColor" fill="'+(fill?'currentColor':'none')+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+(paths[k]||paths.pin)+'"/></svg>'}
const CATS={beach:['Пляжи','#098db6'],pool:['Бассейны','#008d91'],food:['Еда','#e26736'],cafe:['Кофе','#b9793f'],bar:['Бары','#a25fba'],nature:['Природа','#41945c'],water:['На воде','#396fc5'],culture:['Культура','#986342'],market:['Рынки','#bd5647'],sight:['Интересное','#5761b1'],social:['Общение','#cb547c'],sport:['Спорт','#3a9570'],parking:['Парковки','#507088'],pin:['Свои места','#175e52']}
const ZONES=['Весь остров','Dương Đông','Long Beach','Bãi Trường','Ông Lang и Cửa Cạn','Gành Dầu и Bãi Dài','Север и Bãi Thơm','Восток и центр','Sao и Khem','An Thới и Sunset Town','Южные острова']
function art(p){
 const k=p.cat,sea=['water','pool','beach','parking','bar'].includes(k),food=['food','cafe','market'].includes(k),a=sea?['#ffce95','#fa946a','#428f94','#195665','#0d4145']:food?['#ffdb99','#eb7854','#9b3629','#66372a','#381e26']:['#f2d59c','#97caba','#6bafa0','#368383','#125858'];
 const v=[...String(p.id)].reduce((a,b)=>a+b.charCodeAt(0),0);if(sea){if(v%4===1)a.splice(0,5,'#a3e3ec','#74c3bf','#168e93','#176979','#004854');else if(v%4===2)a.splice(0,5,'#ffc3aa','#eb8e82','#b97285','#805487','#433263');else if(v%4===3)a.splice(0,5,'#a8dbde','#7dc1a5','#459981','#258272','#084c4e')}
 const palm='<path d="M36 161Q40 101 76 56Q47 112 50 161M76 56Q20 54 13 98Q44 70 76 56Q31 54 4 70Q18 42 76 56Q34 36 22 36Q54 22 76 56Q60 27 64 5Q89 28 76 56Q82 15 125 25Q91 34 76 56Q124 31 157 64Q107 49 76 56Q125 55 119 101Q103 73 76 56Q89 90 71 111Q75 81 76 56Z"/>';
 let shape=food?'<g transform="translate(152 58)" fill="#fff4d8"><path d="M-55 4h110Q46 49 0 49T-55 4M-28 51h56v5h-56Z"/><g stroke="#fff4d8" stroke-width="4" fill="none" stroke-linecap="round"><path d="M8 4l56-45M21 4l51-31M-20-7q-13-7-3-17T-23-41M-4-7q-13-7-3-17T-7-41"/></g></g>':palm+'<g transform="translate(308 62) scale(-.68 .68)">'+palm+'</g>';
 return '<svg class="scene" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 155" preserveAspectRatio="xMidYMid slice"><rect width="300" height="155" fill="'+a[0]+'"/><circle cx="'+(v%3===1?150:195)+'" cy="'+(v%3===0?48:65)+'" r="36" fill="#fff4cc"/><path fill="'+a[1]+'" d="M0 60Q55 42 106 64T211 75T300 43V155H0"/><path fill="'+a[2]+'" d="M0 90Q26 66 74 83T166 93T241 75T300 58V155H0"/><path fill="'+a[3]+'" d="M0 97H300V155H0"/><path stroke="'+a[0]+'" opacity=".65" stroke-width="2" d="M158 102h70m-60 6h46m-34 6h35m-33 6h19m-35 6h37m-27 6h18M91 111h41m-58 7h33m118-9h27"/><path fill="'+a[4]+'" d="M0 124Q90 149 143 145T300 119V155H0"/><g fill="'+a[4]+'">'+shape+'</g></svg>'
}
