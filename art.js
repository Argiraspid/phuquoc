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
 if(p.options)return mealArt(p);
 const k=p.cat==='fish'?'water':p.cat==='brunch'?'cafe':p.cat,sea=['water','pool','beach','parking','bar'].includes(k),food=['food','cafe','market'].includes(k),a=sea?['#ffce95','#fa946a','#428f94','#195665','#0d4145']:food?['#ffdb99','#eb7854','#9b3629','#66372a','#381e26']:['#f2d59c','#97caba','#6bafa0','#368383','#125858'];
 const v=[...String(p.id)].reduce((a,b)=>a+b.charCodeAt(0),0);if(sea){if(v%4===1)a.splice(0,5,'#a3e3ec','#74c3bf','#168e93','#176979','#004854');else if(v%4===2)a.splice(0,5,'#ffc3aa','#eb8e82','#b97285','#805487','#433263');else if(v%4===3)a.splice(0,5,'#a8dbde','#7dc1a5','#459981','#258272','#084c4e')}
 const palm='<path d="M36 161Q40 101 76 56Q47 112 50 161M76 56Q20 54 13 98Q44 70 76 56Q31 54 4 70Q18 42 76 56Q34 36 22 36Q54 22 76 56Q60 27 64 5Q89 28 76 56Q82 15 125 25Q91 34 76 56Q124 31 157 64Q107 49 76 56Q125 55 119 101Q103 73 76 56Q89 90 71 111Q75 81 76 56Z"/>';
 let shape=food?'<g transform="translate(152 58)" fill="#fff4d8"><path d="M-55 4h110Q46 49 0 49T-55 4M-28 51h56v5h-56Z"/><g stroke="#fff4d8" stroke-width="4" fill="none" stroke-linecap="round"><path d="M8 4l56-45M21 4l51-31M-20-7q-13-7-3-17T-23-41M-4-7q-13-7-3-17T-7-41"/></g></g>':palm+'<g transform="translate(308 62) scale(-.68 .68)">'+palm+'</g>';
 return '<svg class="scene" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 155" preserveAspectRatio="xMidYMid slice"><rect width="300" height="155" fill="'+a[0]+'"/><circle cx="'+(v%3===1?150:195)+'" cy="'+(v%3===0?48:65)+'" r="36" fill="#fff4cc"/><path fill="'+a[1]+'" d="M0 60Q55 42 106 64T211 75T300 43V155H0"/><path fill="'+a[2]+'" d="M0 90Q26 66 74 83T166 93T241 75T300 58V155H0"/><path fill="'+a[3]+'" d="M0 97H300V155H0"/><path stroke="'+a[0]+'" opacity=".65" stroke-width="2" d="M158 102h70m-60 6h46m-34 6h35m-33 6h19m-35 6h37m-27 6h18M91 111h41m-58 7h33m118-9h27"/><path fill="'+a[4]+'" d="M0 124Q90 149 143 145T300 119V155H0"/><g fill="'+a[4]+'">'+shape+'</g></svg>'
}

function mealArt(p){
 const styles=['#ffe2a6','#ffdab9','#f9dfa0','#f6c6ae','#d7e5b2'];
 const sea=p.cat==='fish',dish=p.options,variant=+p.id%5;
 const bg=sea?['#93d5d5','#92c5c4','#9ed4df','#98d0c3','#93c5d4'][variant]:styles[variant];
 let shape;
 if(sea){
  shape='<path fill="#f3955b" d="M123 81L94 58Q89 82 98 104Z M130 68L145 47Q158 49 169 63M131 95L148 112L161 97"/><path fill="#197984" d="M111 81Q156 33 201 79Q159 129 111 81"/><path fill="#54a59c" d="M111 81Q156 74 201 79Q159 129 111 81"/><path d="M174 62Q160 79 175 98M132 70l-3 19m16-24l-4 30m17-31l-5 32" stroke="#fff8d6" stroke-width="3" fill="none"/><circle cx="184" cy="77" r="3.5" fill="#123f44"/><g transform="translate(168 101) rotate(8)"><path fill="#eab634" stroke="#fffce2" stroke-width="2" d="M-22 0a22 22 0 0 0 44 0Z"/><path d="M0 0l-13 16M0 0v21M0 0l13 16" fill="none" stroke="#fffce2" stroke-width="2"/></g><path fill="#548354" d="M115 59Q90 37 122 43Q123 47 125 56Q135 22 136 44Q134 56 115 59"/>'
 }else if(dish.includes('smoothie')||dish.includes('bowl')){
  shape='<circle cx="150" cy="80" r="46" fill="#f38686"/><path fill="#ab375b" d="M108 86Q124 33 175 48Q122 47 129 93Q130 121 183 102Q151 137 116 103Z"/><path fill="#f4cb71" d="M115 64L131 44L143 55L127 75ZM140 92L162 78L171 98L150 110Z"/>'+[0,1,2,3].map((x)=>'<circle cx="'+(153+x*9)+'" cy="'+(49+x*8)+'" r="10" fill="#fff4b3" stroke="#e7b25e" stroke-width="1.5"/><circle cx="'+(153+x*9)+'" cy="'+(49+x*8)+'" r="2" fill="#db9f4f"/>').join('')+[[124,80],[115,91],[129,97],[177,88],[137,76],[146,115]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="5.4" fill="#413851"/>').join('')+'<path fill="#477543" d="M147 84Q142 55 164 58Q166 77 147 84Q153 55 128 55Q128 76 147 84Z"/>'
 }else if(dish.includes('croissant')){
  shape='<g fill="#e99c40" stroke="#a85421" stroke-width="2"><path d="M105 98Q89 49 152 47Q209 54 194 105L176 83L122 80Z"/><path d="M112 58Q123 44 135 44L143 78L126 88Z M188 58Q180 45 164 44L158 78L173 88Z"/><path d="M129 47Q150 37 170 47L160 81Q149 87 139 81Z"/></g><path stroke="#ffd58b" stroke-width="4" fill="none" d="M107 78l6 11M121 57l9 20M141 51l4 20M174 55l-7 21M190 72l-6 13"/>'
 }else{
  shape='<g transform="rotate(-17 150 80)"><rect x="113" y="43" width="74" height="80" rx="17" fill="#db8a42" stroke="#aa5825" stroke-width="4"/><rect x="119" y="49" width="62" height="68" rx="15" fill="#efba74"/>'+[0,1,2,3,4].map(i=>'<path transform="translate(0 '+(i*7)+')" fill="#afc951" stroke="#548044" stroke-width="2" d="M121 65Q136 81 179 51Q165 87 121 75Z"/>').join('')+'<path fill="#fffdf0" d="M136 69Q150 51 163 73Q180 80 169 96Q162 107 145 99Q119 98 136 69"/><circle cx="151" cy="83" r="12" fill="#f1aa28"/></g>'
 }
 return '<svg class="scene" aria-hidden="true" viewBox="0 0 300 160" preserveAspectRatio="xMidYMid slice"><rect width="300" height="160" fill="'+bg+'"/><path fill="#fff" opacity=".21" d="M0 115L235 0H0Z"/><circle cx="153" cy="86" r="64" fill="#3c2e241f"/><circle cx="150" cy="80" r="64" fill="#fffcef"/><circle cx="150" cy="80" r="54" stroke="#dccfb1" stroke-width="1.5" fill="#fcf5da"/>'+shape+'<g fill="none" stroke="#fff9e7" stroke-linecap="round" stroke-width="4"><path d="M72 30v97M64 30v23Q72 69 80 53V30M228 33q-13 15-4 43h4v51"/></g></svg>'
}
