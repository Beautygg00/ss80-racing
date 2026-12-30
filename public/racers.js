// PILOTI: dati. Le battute vengono da fighter.json e dalle carte dell'altro gioco SS80, salvo dove c'e' scritto IPOTESI.
export const RACERS=[
 {id:'gere',name:'GERE',tag:'IL LINKEDIN DEMON',number:'07',color:'#1668e8',accent:'#ffd21f',dark:'#0c2f7a',chassis:'rtx',prop:'',item:'token',stats:{speed:4,accel:3,handling:4,weight:3},line:'TOKENMAXXING!'},
 {id:'nick',name:'NICK',tag:'ENTREPRENEUR',number:'80',color:'#e8231c',accent:'#ffc21a',dark:'#7d0e12',chassis:'cash',prop:'',item:'soldi',stats:{speed:4,accel:4,handling:3,weight:3},line:'TIENI IL RESTO!'},
 {id:'ale',name:'ALE',tag:'IL LENINISTA (CON LA PS5)',number:'17',color:'#cf121d',accent:'#ffc832',dark:'#6b0710',chassis:'buggy',prop:'libro',item:'falce',stats:{speed:3,accel:4,handling:4,weight:3},line:'RED RISE!'},
 {id:'gabri',name:'GABRI',tag:'LO SCHIZZATO DEL TRADING',number:'40',color:'#6a35d9',accent:'#38e08a',dark:'#33147a',chassis:'formula',prop:'grafico',item:'crollo',stats:{speed:5,accel:2,handling:3,weight:4},line:'TIME TO SELL!'},
 {id:'andre',name:'ANDRE',tag:'IL FOTOGRAFO',number:'35',color:'#ff7a1a',accent:'#17324d',dark:'#9a3d05',chassis:'buggy',prop:'fotocamera',item:'flash',stats:{speed:3,accel:4,handling:5,weight:2},line:'SAY CHEESE!'},
 {id:'pietro',name:'PIETRO',tag:'THE RAW DOGGER',number:'27',color:'#4fb9f0',accent:'#ffcb2e',dark:'#0f2f8f',chassis:'classic',prop:'',item:'mozzarella',stats:{speed:3,accel:5,handling:3,weight:3},line:'THE LUNCH!'},
 {id:'matte',name:'MATTE',tag:'THE ENLIGHTENED',number:'42',color:'#f0419c',accent:'#2fe0c4',dark:'#5a1466',chassis:'classic',prop:'',item:'gocce',stats:{speed:4,accel:2,handling:3,weight:5},line:'I HEAR COLORS!'},
 {id:'tommi',name:'TOMMI',tag:'THE COLLECTOR',number:'19',color:'#2c8a57',accent:'#e0b04a',dark:'#123f2b',chassis:'classic',prop:'',item:'cimelio',stats:{speed:3,accel:3,handling:5,weight:3},line:'JUST AN INTEREST!'},
 {id:'tonino',name:'TONINO',tag:'TUTTO BENE?',number:'33',color:'#a3122b',accent:'#ffd94a',dark:'#520816',chassis:'classic',prop:'formaggio',item:'sguardo',stats:{speed:4,accel:2,handling:2,weight:5},line:'TUTTO BENE?'},
 {id:'alle',name:'ALLE',tag:'THE SEXUOLOGIST',number:'11',color:'#12a5a0',accent:'#ff8fc0',dark:'#075456',chassis:'classic',prop:'',item:'penny',stats:{speed:4,accel:4,handling:3,weight:3},line:'GO PENNY!'},
 {id:'misterioso',name:'IL MISTERIOSO',tag:'PROFILO NASCOSTO',number:'??',color:'#2b2f45',accent:'#b6ff3b',dark:'#12141f',chassis:'classic',prop:'antenna',item:'nebbia',stats:{speed:5,accel:3,handling:3,weight:3},line:'...'}
]
export const byId=Object.fromEntries(RACERS.map(r=>[r.id,r]))
