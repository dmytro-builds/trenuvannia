# Шаблон для жінки: акцент на сідниці й ноги (або спину й плечі)
def B(t,pool,S,V,core=False,sets=None,light=False):
    it={"label":t,"pool":pool}
    if sets: it["sets"]=sets
    if light: it["light"]=True
    return {"core":core,"items":[it],"restSec":{"S":S,"V":V},"type":t}
def M(k,S,V): return {"core":True,"items":[k],"restSec":{"S":S,"V":V},"type":"Основна вправа"}
BACKH=["row","dbrow","chestrow","invrow","bbrow","tbarrow"];BACKV=["latpd","closelat","pullup","straightarm"]
SIDE=["lateral","cablelateral","frontraise","uprightrow"];REAR=["facepull","revpec","reardelt","cablereardelt","ytraise"]
girl={
"L":{"name":"Ноги","accent":"legs","focus":"Акцент на стегна й сідниці. Верх лише одна тяга.","blocks":[
  M("squat",165,120),
  B("Сідниці й задня поверхня",["rdl","dbrdl","legcurl","pullthrough","hyperext","slrdl"],105,90,True),
  B("Ноги: передня поверхня",["legext","legpress","lunge","stepup","walklunge","splitsmith","goblet"],105,90),
  B("Спина: тяга зверху",BACKV,105,90),
  B("Сідниці збоку",["abductor","cablekick","sumo"],75,65),
  B("Прес: низ",["legraise","captain","revcrunch","scissors","hanglegs","deadbug"],60,45,sets=2),
  B("Литки",["calf","seatedcalf","presscalf","smithcalf","singlecalf"],75,60,sets=2)]},
"G":{"name":"Сідниці","accent":"legs","focus":"Головне — сідничний міст. Далі одна нога, задня поверхня стегна й трохи верху.","blocks":[
  M("hipthrust",150,120),
  B("Сідниці: на одній нозі",["bulgarian","stepup","lunge","walklunge","splitsmith"],105,90,True),
  B("Задня поверхня стегна",["legcurl","dbrdl","rdl","hyperext","pullthrough","kbswing"],105,90),
  B("Спина: тяга до пояса",BACKH,105,90),
  B("Сідниці збоку",["abductor","cablekick"],75,65),
  B("Плечі збоку",SIDE,75,60,sets=2),
  B("Кор: статика",["plank","sideplank","deadbug","hollowhold","pallof"],60,45,sets=2)]},
"B":{"name":"Спина","accent":"back","focus":"Акцент на спину й поставу. Ноги легко.","blocks":[
  M("deadlift",180,135),
  B("Спина: тяга до пояса",BACKH,105,90,True),
  B("Спина: тяга зверху",BACKV,105,90),
  B("Задні дельти",REAR,75,60),
  B("Ноги легко",["legext","adductor","goblet","sumo","stepup"],90,75,sets=2),
  B("Біцепс",["curl","hammer","cablecurl","machinecurl","inclinecurl","concentration","ropehammer"],75,60,sets=2),
  B("Прес: косі",["pallof","woodchop","russtwist","bicycle"],60,45,sets=2)]},
"U":{"name":"Верх тіла","accent":"shoulders","focus":"Плечі, груди, спина й руки. Сідниці лише одна легка вправа.","blocks":[
  M("dbpress",135,105),
  B("Груди",["dbbench","chestpress","inclinedb","pushup","cablefly","pecdeck","bench"],105,90,True),
  B("Спина: тяга зверху",BACKV,105,90),
  B("Плечі збоку",SIDE,75,60),
  B("Сідниці легко",["cablekick","abductor","machinebridge","pullthrough"],75,65,sets=2),
  B("Трицепс",["pushdown","overheadext","cableoverhead","barpushdown","kickback","benchdip"],75,60,sets=2),
  B("Прес: скручування",["cablecrunch","crunch","machinecrunch","declinecrunch"],60,45,sets=2)]}}
girlCycle=[{"m":m,"w":w} for w,m in(("L","S"),("U","V"),("G","S"),("B","V"),("L","V"),("U","S"),("G","V"),("B","S"))]
girlRel={"hipthrust":1.25,"machinebridge":1.0,"abductor":.7,"cablekick":.2,"legpress":1.8,"dbbench":.34,"chestpress":.7,"lateral":.5}
P=lambda a,b,c,d,s=4,v=3:{"S":{"sets":s,"min":a,"max":b},"V":{"sets":v,"min":c,"max":d}}
# у легших вагах один диск це великий відсоток, тому на силовому дні повторень трохи більше
girlPresc={"squat":{"S":{"sets":4,"min":5,"max":8}},"bench":{"S":{"sets":4,"min":6,"max":8}},"dbpress":{"S":{"sets":3,"min":8,"max":10}},"deadlift":{"S":{"sets":3,"min":5,"max":6}},"hipthrust":P(6,8,10,15)}
girlSummary={"0":"Чотири тренування по колу: ноги, верх тіла, сідниці, спина. Сідниці й стегна працюють щоразу, хоча б трохи. Грудям і рукам досить меншого обсягу. План складено за твоєю анкетою.","2":"Чотири тренування по колу: ноги, верх тіла, сідниці, спина. Спина й плечі отримують додаткові підходи. План складено за твоєю анкетою."}
girlRules=["Коло з 8 тренувань: ноги, верх, сідниці, спина, і так двічі. Важчі й легші дні чергуються. Черга не прив'язана до днів тижня.","Одна важка вправа на тренування. Після ніг іде верх, після сідниць спина, тож м'язи встигають відпочити."]
girlEvidence=[
{"src":"Refalo та ін., PeerJ, 2025","t":"Відносно свого старту м'язи в жінок ростуть так само, як у чоловіків: 29 досліджень. Тому вправи й принципи ті самі, а відрізняються стартові ваги, кроки й акцент, який обираєш ти.","url":"https://pubmed.ncbi.nlm.nih.gov/40028215/"},
{"src":"Roberts та ін., J Strength Cond Res, 2020","t":"Відносна сила верху в жінок на початку зростає навіть швидше, ніж у чоловіків. Тож не бійся тренувати верх.","url":"https://pubmed.ncbi.nlm.nih.gov/32218059/"},
{"src":"Plotkin та ін., Front Physiol, 2023 (виправлення 2026)","t":"Сідничний міст і присідання дали схожий ріст сідниць, а стегна краще росли від присідань. Тому в плані є обидві вправи.","url":"https://pubmed.ncbi.nlm.nih.gov/37877099/"},
{"src":"Nuckols та ін., PeerJ, 2026","t":"У жимі лежачи жінки швидше відновлювались між підходами. Тому паузи в легші дні трохи коротші. Якщо їх мало, додай 30 секунд.","url":"https://pubmed.ncbi.nlm.nih.gov/41527566/"},
{"src":"Colenso-Semple та ін., Front Sports Act Living, 2023","t":"Немає надійних доказів, що план треба міняти під фази циклу. Орієнтуйся на самопочуття: перед тренуванням журнал питає про нього й сам полегшує день.","url":"https://pubmed.ncbi.nlm.nih.gov/37033884/"}]
