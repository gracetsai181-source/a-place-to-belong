// 猴丸子養成：劇情動畫資料與播放器
'use strict';

// 每個劇情是一串「鏡頭」。cast 會沿用上一個鏡頭的設定再覆蓋。
// x：0~100（畫面左右位置）；expr：表情；pose：動作；anim：hop/shake/tremble/spin；fx：特效
function buildStory(id, ctx) {
  const F = ctx.friends; // 已解鎖朋友
  const has = (k) => F.includes(k);
  const st = ctx.stage;
  // 爬藤蔓時讓手抓在藤蔓上：幼猴～少年猴的爬樹圖手在左邊，成猴的在右邊
  const grab = (vx) => vx + (st === 'adult' ? -5 : 5);
  switch (id) {
    case 'fest0': case 'fest1': case 'fest2': case 'fest3': {
      const si = Number(id.slice(4));
      const pals = ['isshin', 'daishi', 'momo', 'kuri', 'yama'].filter(has);
      const back = [[24, 32], [76, 32], [38, 40], [62, 40], [50, 46]];
      const cast = { hmz: { x: 50, expr: 'happy' } };
      pals.forEach((f, i) => { cast[f] = { x: back[i][0], y: back[i][1], s: 0.82, z: 1, expr: 'happy', flip: back[i][0] > 50 }; });
      const hide = Object.fromEntries(Object.keys(cast).filter((k) => k !== 'hmz').map((k) => [k, Object.assign({}, cast[k], { x: cast[k].x < 50 ? -20 : 120 })]));
      const comeIn = Object.fromEntries(pals.map((f) => [f, { x: cast[f].x, dur: 1600 }]));
      const all = (o) => Object.fromEntries(pals.map((f) => [f, o]));
      const p0 = pals[0] || 'hmz', p1 = pals[1] || p0;
      if (si === 0) return { title: '春天的賞花會', bg: 'park', season: 0, steps: [
        { fade: 'white', narr: '櫻花開得滿滿的。今天是猴山一年一度的賞花會！', fx: 'petals', cast: Object.assign({ hmz: { x: 50, expr: 'happy', prop: 'basket' } }, hide) },
        { cast: Object.assign({ hmz: { anim: 'bounce', emo: '♪' } }, comeIn), say: [p0, p0 === 'isshin' ? '弟弟，我們一起鋪野餐墊吧！' : '快來快來，這裡的櫻花最漂亮！'] },
        { cast: { hmz: { anim: null, prop: null, expr: 'surprise', pose: 'up', emo: '!' }, _flower: { x: 52, y: 160, s: 0.6 } }, auto: 50 },
        { cast: { _flower: { x: 50, y: 95, dur: 1800, anim: 'roll' } }, say: ['hmz', '哇……花瓣掉在我鼻子上了！'] },
        { cast: Object.assign({ _flower: { hide: true, anim: null }, hmz: { expr: 'laugh', pose: 'idle', prop: 'peach' } }, all({ prop: 'peach', expr: 'laugh' })), say: [p1, has('momo') ? '櫻花糰子好好吃～一人一串！' : '來，吃櫻花糰子！'], sfx: 'yum' },
        { cam: { z: 1.2, x: 50, y: 60 }, cast: Object.assign({ hmz: { expr: 'eat', anim: 'nod' } }, all({ expr: 'happy', anim: 'sway' })), narr: '大家一起看著櫻花，吃著糰子，度過了暖洋洋的春日午後。', fx: 'petals' },
        { cam: 'reset', cast: Object.assign({ hmz: { expr: 'sit', prop: null, anim: null } }, all({ anim: null, prop: null })), fx: 'hearts', narr: '風一吹，櫻花像雪一樣飄下來。' },
      ] };
      if (si === 1) return { title: '夏日祭的煙火', bg: 'night', season: 1, steps: [
        { fade: 'black', narr: '夏天的夜晚，猴山的夏日祭開始了！', cast: Object.assign({ hmz: { x: 50, expr: 'happy' }, _lantern1: { x: 15, y: 150, z: 300 }, _lantern2: { x: 50, y: 165, z: 300 }, _lantern3: { x: 85, y: 150, z: 300 } }, hide) },
        { cast: Object.assign({ _lantern1: { anim: 'float' }, _lantern2: { anim: 'float' }, _lantern3: { anim: 'float' } }, comeIn), say: [p0, '聽說今天晚上會放煙火喔！'] },
        { cast: { hmz: { prop: 'melon', expr: 'eat' } }, say: ['hmz', '西瓜好冰好甜！'], sfx: 'yum' },
        { fx: 'fireworks', shake: true, narr: '咻——碰！夜空開出了一朵好大的花。', cast: { hmz: { expr: 'scared', anim: 'tremble', emo: '!', prop: null } } },
        ...(has('isshin') ? [{ cast: { isshin: { x: 60, y: 0, s: 1, z: null, dur: 900 }, hmz: { anim: null, expr: 'idle' } }, say: ['isshin', '不怕不怕，姐姐牽著你一起看。'], fx: 'fireworks' }] : []),
        { cast: { hmz: { expr: 'surprise', anim: null, emo: null } }, say: ['hmz', '好、好大聲……可是，好漂亮喔！'], fx: 'fireworks' },
        { cast: Object.assign({ hmz: { expr: 'laugh', pose: 'up', anim: 'bounce' } }, all({ anim: 'bounce', expr: 'laugh' })), say: [p1, '你看，那個像不像一顆大蘋果？'], fx: 'fireworks' },
        { cam: { z: 1.15, x: 50, y: 40 }, narr: '五顏六色的煙火，把大家的笑臉照得亮亮的。', fx: 'fireworks' },
      ] };
      if (si === 2) return { title: '中秋賞月', bg: 'night', season: 2, steps: [
        { fade: 'black', narr: '秋天的晚上，月亮又大又圓。', fx: 'leaves', cast: Object.assign({ hmz: { x: 50, expr: 'sit' }, _moon: { x: 72, y: 125, z: 0 } }, hide) },
        { cast: comeIn, say: [has('yama') ? 'yama' : p0, has('yama') ? '呵呵，中秋節要一起賞月，吃月見糰子喔。' : '今天的月亮好圓喔！'] },
        { cam: { z: 1.3, x: 70, y: 20 }, cast: { hmz: { expr: 'surprise', pose: 'up', emo: '?' } }, say: ['hmz', '月亮上面……是不是住著一隻兔子？'] },
        { cam: 'reset', cast: Object.assign({ hmz: { expr: 'eat', pose: 'idle', prop: 'kaki' } }, has('momo') ? { momo: { prop: 'chestnut', expr: 'eat' } } : {}), say: [p1, has('momo') ? '先吃柿子和栗子！月亮跑不掉的～' : '來，這顆最大的柿子給你！'], sfx: 'yum' },
        { cast: Object.assign({ hmz: { expr: 'happy', prop: null, emo: '♥' } }, all({ expr: 'happy', anim: 'sway' })), narr: '大家靠在一起，一邊吃著秋天的果子，一邊看著圓圓的月亮。', fx: 'sparkle' },
      ] };
      return { title: '新年的溫泉', bg: 'onsen', season: 3, steps: [
        { fade: 'black', narr: '下雪的冬夜，大家一起泡在溫泉裡迎接新年。', cast: Object.assign({ hmz: { x: 50, expr: 'happy' } }, hide), fx: 'snow' },
        { cast: comeIn, narr: '大家一個接一個，撲通撲通地跳進溫泉。', sfx: 'splash' },
        { cast: { hmz: { expr: 'happy', anim: 'shiver', emo: '!' } }, say: ['hmz', '好暖和喔……雪花掉在頭上冰冰的！'], fx: 'snow' },
        { cast: { hmz: { anim: null }, [p0]: { anim: 'nod' } }, say: [p0, p0 === 'isshin' ? '新的一年，姐姐也會一直保護你喔。' : '新的一年也要一起玩喔！'] },
        { cam: { z: 1.25, x: 50, y: 65 }, cast: Object.assign({ hmz: { expr: 'love', pose: 'up', anim: 'bounce', emo: '♥' } }, all({ anim: 'bounce' })), say: ['hmz', '新年快樂！明年也要一直在一起！'], fx: 'fireworks' },
        { cam: 'reset', cast: Object.assign({ hmz: { anim: null, pose: 'idle' } }, all({ anim: null })), narr: '熱呼呼的溫泉冒著白煙，猴山迎來了新的一年。', fx: 'snow' },
      ] };
    }
    case 'date0': return { title: '約會：一起看夕陽', bg: 'park', season: ctx.season, steps: [
      { fade: 'black', fx: 'sunset', narr: '傍晚，猴丸子約一心爬到猴山頂。', cast: { hmz: { x: -15, expr: 'idle' }, isshin: { x: -30, expr: 'happy' } } },
      { cast: { hmz: { x: 40, dur: 2200 }, isshin: { x: 24, dur: 2200 } }, auto: 2300 },
      { cast: { hmz: { pose: 'up', expr: 'happy', flip: true, emo: '!' }, isshin: { x: 62, dur: 1200, flip: true } }, say: ['hmz', '一心，你看！太陽變成橘色的了！'], fx: 'sunset' },
      { cast: { isshin: { expr: 'sit' }, hmz: { expr: 'sit', pose: 'idle', flip: false, x: 44 } }, say: ['isshin', '好漂亮……小時候你還要我牽著才敢爬上來呢。'], fx: 'sunset' },
      { cam: { z: 1.3, x: 52, y: 70 }, cast: { hmz: { expr: 'idle', pose: 'reach', x: 48 } }, say: ['hmz', '現在換我牽你。'] },
      { cast: { isshin: { expr: 'shy', emo: '♥' }, hmz: { expr: 'love', pose: 'idle' } }, narr: '一心的臉，好像比夕陽還要紅。', fx: 'hearts' },
      { cam: 'reset', fx: 'sunset', narr: '兩隻猴子並肩坐著，一直看到太陽下山。' },
    ] };
    case 'date1': return { title: '約會：溫泉散步', bg: 'onsen', season: 3, steps: [
      { fade: 'black', narr: '溫泉邊冒著白白的熱氣。', cast: { hmz: { x: 115, expr: 'idle' }, isshin: { x: 130, expr: 'idle' } }, fx: 'snow' },
      { cast: { hmz: { x: 40, dur: 2200 }, isshin: { x: 62, dur: 2400 } }, auto: 2500, fx: 'snow' },
      { cast: { isshin: { expr: 'sad', anim: 'shiver', emo: '💧', flip: true }, hmz: { flip: false } }, say: ['isshin', '好冷喔……'] },
      { cast: { hmz: { x: 52, pose: 'hug', expr: 'shy' }, isshin: { anim: null, emo: null } }, say: ['hmz', '靠過來一點，這樣就不冷了。'] },
      { cam: { z: 1.3, x: 55, y: 68 }, cast: { isshin: { expr: 'shy', emo: '♥' } }, say: ['isshin', '……嗯。你什麼時候變得這麼可靠了？'] },
      { cam: 'reset', cast: { hmz: { pose: 'idle', expr: 'love' }, isshin: { expr: 'love' } }, narr: '兩隻猴子靠在一起，看著雪一片一片落進溫泉裡。', fx: 'snow' },
    ] };
    case 'date2': return { title: '約會：一起數星星', bg: 'night', season: ctx.season, steps: [
      { fade: 'black', fx: 'sparkle', narr: '夜晚，兩隻猴子躺在草地上。', cast: { hmz: { x: 38, expr: 'back' }, isshin: { x: 64, expr: 'back', flip: true } } },
      { cast: { isshin: { emo: '♪' } }, say: ['isshin', '一、二、三……你看那顆最亮的！'], fx: 'sparkle' },
      { cast: { _star: { x: 70, y: 190, s: 1.2, z: 0, anim: 'float' }, hmz: { expr: 'sit' } }, say: ['hmz', '山爺爺說，那是許願星。'] },
      { cast: { isshin: { expr: 'sit', emo: '?' } }, say: ['isshin', '那你許了什麼願？'] },
      { cam: { z: 1.3, x: 50, y: 70 }, cast: { hmz: { expr: 'shy', emo: '💦' } }, say: ['hmz', '……秘密。可是，跟你有關係。'] },
      { cast: { isshin: { expr: 'shy', emo: '♥', anim: 'nod' } }, narr: '一心把臉埋進手裡，偷偷地笑了。', fx: 'hearts' },
      { cam: 'reset', cast: { hmz: { expr: 'back' }, isshin: { expr: 'back' } }, fx: 'sparkle', narr: '流星劃過夜空，兩個人都偷偷許了一樣的願望。' },
    ] };
    case 'date3': return { title: '約會：楓葉下的心意', bg: 'park', season: 2, steps: [
      { fade: 'black', narr: '楓葉紅了。兩隻猴子在楓樹下散步。', fx: 'leaves', cast: { hmz: { x: -15, expr: 'idle' }, isshin: { x: -30, expr: 'happy' } } },
      { cast: { hmz: { x: 38, dur: 2200 }, isshin: { x: 60, dur: 2600 } }, auto: 2700, fx: 'leaves' },
      { cast: { _leaf: { x: 62, y: 170, s: 0.6 }, isshin: { flip: true } }, auto: 50 },
      { cast: { _leaf: { x: 64, y: 50, dur: 2000, anim: 'roll' } }, narr: '一片楓葉輕輕飄下來，落進一心的手裡。', auto: 2100 },
      { cast: { _leaf: { hide: true, anim: null }, isshin: { prop: 'leaf', pose: 'reach', emo: '!' } }, say: ['isshin', '你看，這片楓葉是愛心的形狀耶。'] },
      { cam: { z: 1.3, x: 50, y: 70 }, cast: { hmz: { expr: 'shy', x: 44, emo: '💦' } }, say: ['hmz', '一心……我一直都好喜歡你。不是弟弟那種喜歡。'] },
      { cast: { isshin: { expr: 'surprise', emo: '!', pose: 'idle' } }, narr: '一心愣住了。', auto: 1500 },
      { cast: { isshin: { expr: 'shy', anim: 'hop', emo: '♥' } }, say: ['isshin', '笨蛋……我早就知道了。我也是。'], fx: 'hearts', sfx: 'heart' },
      { cam: 'reset', cast: { hmz: { x: 50, expr: 'love' }, isshin: { x: 58, expr: 'love' } }, fx: 'leaves', narr: '楓葉在兩個人身邊轉呀轉，像是在偷偷祝福。' },
    ] };
    case 'firstword': return { title: '第一次叫你', bg: 'park', steps: [
      { narr: '這天早上，猴丸子一直盯著你看，小嘴巴動來動去。', cast: { hmz: { x: 50, expr: 'idle' } } },
      { voice: 1, say: ['hmz', '咿……咿呀……'], cast: { hmz: { expr: 'surprise' } } },
      { voice: 1, say: ['hmz', `${ctx.owner[0]}……${ctx.owner[0]}……`], cast: { hmz: { expr: 'idle', anim: 'hop' } } },
      { voice: 1, say: ['hmz', `${ctx.owner}！`], cast: { hmz: { expr: 'laugh', pose: 'up', anim: 'hop' } }, fx: 'hearts' },
      { narr: `猴丸子第一次叫出了你的名字。從今以後，牠每天都會這樣叫你。`, fx: 'hearts' },
    ] };
    case 'explore': return { title: '和大石去探險', bg: 'forest', steps: [
      { fade: 'black', narr: '大石神秘兮兮地拉著猴丸子，往森林深處走。', cast: { hmz: { x: -15, expr: 'idle' }, daishi: { x: -30, expr: 'happy' } } },
      { cast: { hmz: { x: 16, dur: 2000 }, daishi: { x: 30, dur: 2000, anim: 'hop' } }, say: ['daishi', '聽說森林裡面有一座秘密瀑布！我們去找！'] },
      { cast: { _stream: { x: 50, y: -40, z: 2 }, _log: { x: 56, y: 1, z: 3 } }, auto: 50 },
      { cast: { daishi: { x: 56, y: 9, dur: 1400, anim: 'sway' } }, narr: '前面是一根橫在小溪上的獨木橋。大石張開雙手，搖搖晃晃地走了過去。' },
      { cast: { daishi: { x: 86, y: 0, dur: 1300, anim: 'hop', flip: true, expr: 'laugh' } }, say: ['daishi', '過來過來！很簡單的！'] },
      { cast: { hmz: { x: 26, expr: 'scared', anim: 'tremble', emo: '💦' } }, say: ['hmz', '橋……橋在晃……下面是水……'] },
      { hold: true, narr: '猴丸子不敢過橋……長按畫面，給牠勇氣！', then: (held) => held ? [
        { cast: { hmz: { x: 46, y: 9, expr: 'puff', anim: 'sway', dur: 1500 } }, narr: '猴丸子深呼吸，張開雙手，一步、兩步……' },
        { shake: true, cast: { hmz: { expr: 'scared', anim: 'shiver', emo: '!' } }, narr: '橋晃了一下！', sfx: 'whoosh', auto: 1300 },
        { cast: { hmz: { x: 64, y: 9, expr: 'puff', anim: 'sway', dur: 1400, emo: null } }, narr: '猴丸子穩住身體，咬著牙繼續走……' },
        { cast: { hmz: { x: 76, y: 0, expr: 'laugh', anim: 'bigjump', emo: '!' }, daishi: { expr: 'laugh', anim: 'hop' } }, say: ['hmz', '我過來了！我自己走過來了！'], sfx: 'level' },
      ] : [
        { cast: { daishi: { x: 60, y: 9, dur: 1200, flip: true, expr: 'happy', pose: 'reach' } }, say: ['daishi', '別怕，抓著我的手，我們一起走！'] },
        { cast: { hmz: { x: 46, y: 9, expr: 'idle', anim: 'sway', dur: 1300 }, daishi: { pose: 'idle' } }, narr: '大石倒退著走，牽著猴丸子一步一步往前。', auto: 1500 },
        { cast: { hmz: { x: 74, y: 0, expr: 'happy', anim: null, dur: 1500 }, daishi: { x: 86, y: 0, dur: 1500, back: 1 } }, narr: '終於走到對岸了！' },
      ] },
      { fade: 'white', cast: { _stream: { hide: true }, _log: { hide: true }, hmz: { x: 36, y: 0, flip: false, anim: null, expr: 'surprise', emo: '!' }, daishi: { x: 62, y: 0, flip: true, expr: 'surprise', emo: '!' } }, fx: 'sparkle', narr: '穿過最後一片樹叢——眼前出現了一座掛著彩虹的瀑布！' },
      { cam: { z: 1.25, x: 50, y: 60 }, cast: { daishi: { expr: 'laugh', anim: 'bounce' }, hmz: { expr: 'laugh', anim: 'bounce' } }, say: ['daishi', '找到了！是彩虹瀑布！'], fx: 'confetti' },
      { cam: 'reset', cast: { daishi: { anim: null, expr: 'happy' }, hmz: { anim: null, expr: 'sit' } }, say: ['daishi', '這裡就是我們兩個的秘密基地。不可以告訴別人喔！'] },
      { cast: { hmz: { expr: 'happy', anim: 'nod', emo: '♥' } }, narr: '兩個好朋友勾勾手指，約好要一起守住這個秘密。', fx: 'hearts' },
    ] };
    case 'sports': {
      const fans = ['isshin', 'momo', 'kuri'].filter(has);
      const fanCast = {}; fans.forEach((f, k) => { fanCast[f] = { x: [24, 50, 76][k], y: 40, s: 0.75, z: 1, expr: 'happy' }; });
      const cheer = Object.fromEntries(fans.map((f) => [f, { anim: 'bounce', expr: 'laugh' }]));
      return { title: '猴山運動會', bg: 'park', steps: [
        { card: '猴山運動會' },
        { fade: 'white', fx: 'confetti', cast: Object.assign({ hmz: { x: 30, expr: 'idle' }, daishi: { x: 50, expr: 'happy' }, toge: { x: 70, expr: 'idle', flip: true } }, fanCast), narr: '今天是猴山一年一度的運動會！大家都來加油了。' },
        { cast: { toge: { expr: 'puff', emo: '💢', anim: 'hop' } }, say: ['toge', '這次我不會輸給你們的！'] },
        { cast: { yama: { x: 112, expr: 'happy', flip: true } }, auto: 50 },
        { cast: { yama: { x: 86, dur: 1500 } }, auto: 1600 },
        { cast: { yama: { expr: 'teach' } }, say: ['yama', '第一項：賽跑！跑到大樹那邊再跑回來。大家到起跑線！'] },
        { cast: { hmz: { x: 14, flip: false, dur: 900 }, daishi: { x: 24, flip: false, dur: 900 }, toge: { x: 34, flip: false, dur: 900 }, yama: { x: 86 } }, auto: 1000 },
        { cast: { hmz: { expr: 'puff', anim: 'nod' }, daishi: { expr: 'puff' }, toge: { expr: 'puff' }, yama: { expr: 'idle' } }, say: ['yama', '各就各位……預備……'] },
        { sfx: 'pop', shake: true, cast: { hmz: { x: 115, dur: 2600, expr: 'happy' }, daishi: { x: 118, dur: 2300, expr: 'laugh' }, toge: { x: 121, dur: 2450, expr: 'happy' }, ...cheer, yama: { expr: 'point' } }, say: ['yama', '開始！'] },
        { cast: { ...Object.fromEntries(fans.map((f) => [f, { anim: null }])) }, narr: '咻——！三隻猴子一溜煙衝了出去，跑向大樹。', auto: 2400 },
        { cast: { daishi: { x: 62, flip: true, dur: 1600, expr: 'laugh' }, toge: { x: 72, flip: true, dur: 1500, expr: 'puff' }, hmz: { x: 80, flip: true, dur: 1300, expr: 'puff' } }, say: [fans[0] || 'yama', '大石第一！刺頭第二！猴丸子加油——！'], auto: 1700 },
        { cast: { daishi: { x: 22, dur: 900, expr: 'laugh', anim: 'bigjump' }, toge: { x: 36, dur: 1000 }, hmz: { x: 50, dur: 1100, expr: 'sad' } }, sfx: 'level', say: ['yama', '賽跑第一名：大石！'] },
        { cast: { hmz: { expr: 'sad', emo: '💦' }, daishi: { flip: false } }, say: ['hmz', '呼、呼……跑太快了啦……'] },
        { cast: { daishi: { expr: 'happy', emo: '♪' } }, say: ['daishi', '嘿嘿，跑步我最快！不過下一項才是重頭戲喔！'] },
        { fade: 'black', cast: Object.assign({ hmz: { x: grab(30), y: 0, expr: 'idle', flip: false, emo: null }, daishi: { x: 55, y: 0, expr: 'happy', flip: false }, toge: { x: 80, y: 0, expr: 'idle', flip: false }, yama: { x: 112 }, _vine1: { x: 30, y: 0, z: 2 }, _vine2: { x: 50, y: 0, z: 2 }, _vine3: { x: 75, y: 0, z: 2 } }, fanCast), say: ['yama', '最後一項：爬藤蔓比賽！第一個摸到藤蔓頂端的就是冠軍！'] },
        { cast: { hmz: { expr: 'scared', emo: '💦' } }, narr: '藤蔓好高好高。猴丸子吞了一下口水。' },
        { sfx: 'pop', cast: { hmz: { y: 25, expr: 'climb', anim: 'climbing', dur: 1200 }, daishi: { x: 50, y: 28, anim: 'climbing', dur: 1200 }, toge: { x: 75, y: 32, anim: 'climbing', dur: 1200, expr: 'puff' }, ...cheer, yama: { expr: 'point' } }, say: ['yama', '開始！'] },
        { hold: true, cast: { ...Object.fromEntries(fans.map((f) => [f, { anim: 'bounce' }])) }, narr: '大家拚命往上爬！長按畫面，替猴丸子加油！', then: (held) => held ? [
          { cast: { hmz: { y: 90, dur: 1500, anim: 'climbing' }, daishi: { y: 60, dur: 1500, anim: 'climbing' }, toge: { y: 70, dur: 1500, anim: 'climbing' } }, narr: '聽到你的加油聲，猴丸子手腳並用，一口氣往上衝！' },
          { cast: { hmz: { x: 30, y: 100, expr: 'laugh', anim: 'hop', emo: '!' }, daishi: { y: 75, anim: null, expr: 'surprise' }, toge: { y: 82, anim: null, expr: 'surprise' } }, say: ['yama', '第一名！猴丸子！'], fx: 'confetti', sfx: 'cheer' },
          { fade: 'black', cast: Object.assign({ hmz: { x: 50, y: 0, expr: 'laugh', hat: 'crown', prop: 'star', anim: 'bounce' }, daishi: { x: 28, y: 0, expr: 'laugh' }, toge: { x: 72, y: 0, expr: 'happy', flip: true }, yama: { x: 86, flip: true }, _vine1: { hide: true }, _vine2: { hide: true }, _vine3: { hide: true } }, cheer), say: ['toge', '可惡……下次再比！不過，恭喜你啦。'], fx: 'confetti' },
        ] : [
          { cast: { daishi: { y: 100, dur: 1400, anim: 'climbing' }, hmz: { y: 75, dur: 1400, anim: 'climbing' }, toge: { y: 60, dur: 1400, anim: 'climbing' } }, narr: '大石咻咻咻地爬上去，猴丸子也拚命追！' },
          { cast: { daishi: { anim: 'hop', expr: 'laugh' }, hmz: { y: 92, anim: null, expr: 'happy' }, toge: { y: 70, anim: null } }, say: ['yama', '第一名大石！第二名猴丸子！'], fx: 'confetti', sfx: 'cheer' },
          { fade: 'black', cast: Object.assign({ hmz: { x: 50, y: 0, expr: 'happy', prop: 'star', anim: null }, daishi: { x: 28, y: 0, expr: 'laugh', hat: 'crown' }, toge: { x: 72, y: 0, expr: 'happy', flip: true }, yama: { x: 86, flip: true }, _vine1: { hide: true }, _vine2: { hide: true }, _vine3: { hide: true } }, cheer), say: ['hmz', '好可惜……下次我要更努力！'] },
          { cast: { daishi: { anim: 'hop' } }, say: ['daishi', '你超強的！差一點點就贏我了！'], fx: 'confetti' },
        ] },
        { cast: { ...Object.fromEntries(fans.map((f) => [f, { anim: null }])), hmz: { anim: null } }, narr: '夕陽下，大家累得躺在草地上，笑得好開心。這是最棒的運動會！', fx: 'sunset' },
      ] };
    }
    case 'birth': return { title: '猴丸子誕生', bg: 'park', season: 0, steps: [
      { narr: '春天的猴山，櫻花開滿了枝頭。', cast: { hmz: { x: 50, expr: 'sleep' } }, fx: 'petals' },
      { narr: '在溫暖的陽光下，一隻小小的日本獼猴誕生了。' },
      { cast: { hmz: { expr: 'surprise', anim: 'hop' } }, say: ['hmz', '……？'] },
      { cast: { hmz: { expr: 'scared', anim: 'tremble' } }, narr: '牠第一次看見這個大大的世界，有點害怕。' },
      { narr: '這時，牠發現了你。', cast: { hmz: { expr: 'idle' } } },
      { cast: { hmz: { expr: 'happy', pose: 'up', anim: 'hop' } }, say: ['hmz', '嘰！'] },
      { narr: '請替這隻小獼猴取個名字。從今天起，好好照顧牠，陪牠一起長大吧。', fx: 'hearts' },
    ] };
    // ================= 朋友物語 =================
    case 'isshin': return { title: '初遇一心', bg: 'park', steps: [
      { fade: 'black', narr: '春天的午後。猴丸子一個人坐在鞦韆旁，抱著一顆紅紅的蘋果。', fx: 'petals', cast: { hmz: { x: 40, expr: 'sit', prop: 'apple' } } },
      { cast: { hmz: { expr: 'idle', emo: '♪' } }, say: ['hmz', '嘰……（大家都在玩，好熱鬧喔）'] },
      { sfx: 'caw', cast: { _crow: { x: -15, y: 150 } }, auto: 50 },
      { cast: { _crow: { x: 70, y: 120, dur: 1300 }, hmz: { expr: 'scared', emo: '!', anim: 'hop' } }, narr: '嘎——！一隻大烏鴉從天上俯衝下來，盯著猴丸子的蘋果！' },
      { sfx: 'caw', cast: { _crow: { x: 52, y: 55, dur: 700 }, hmz: { expr: 'scared', anim: 'tremble', emo: '💧' } }, say: ['hmz', '嗚哇……不要……走開……'] },
      { sfx: 'whoosh', cast: { isshin: { x: 115, expr: 'puff', flip: true } }, auto: 50 },
      { cast: { isshin: { x: 72, dur: 700, emo: '💢', anim: 'hop' } }, say: ['isshin', '走開！不准欺負小寶寶！'] },
      { sfx: 'caw', cast: { _crow: { x: 130, y: 170, dur: 1100 }, isshin: { anim: 'bigjump' } }, narr: '小猴子用力揮著手跳起來，烏鴉嚇得飛走了。', shake: true },
      { cast: { _crow: { hide: true }, isshin: { x: 60, expr: 'happy' }, hmz: { expr: 'surprise', emo: '?' } }, say: ['isshin', '不怕不怕，烏鴉被我趕跑囉。你沒事吧？'] },
      { cast: { hmz: { expr: 'idle' } }, say: ['hmz', '嘰……？'] },
      { cam: { z: 1.25, x: 50, y: 72 }, cast: { isshin: { expr: 'laugh', emo: '♪' } }, say: ['isshin', '我叫一心，比你大一歲喔！你好小喔，是剛出生的小寶寶吧？'] },
      { cast: { isshin: { x: 56, expr: 'happy', prop: 'flower', pose: 'reach' } }, say: ['isshin', '這朵櫻花送給你。我幫你戴上……'] },
      { sfx: 'sparkle', cast: { isshin: { prop: null, pose: 'idle' }, hmz: { hat: 'sakura', expr: 'laugh', anim: 'hop', emo: '♥' } }, say: ['isshin', '好可愛！'] },
      { cast: { isshin: { expr: 'heart' } }, say: ['isshin', '以後，我就是你的姐姐！誰欺負你，姐姐都會保護你！'], fx: 'hearts' },
      { cast: { hmz: { x: 46, pose: 'hug', expr: 'love', prop: null } }, say: ['hmz', '姐……姐……'], sfx: 'heart' },
      { cam: 'reset', cast: { isshin: { expr: 'leap', anim: 'hop' } }, say: ['isshin', '哇！你叫我姐姐了！走，我們去盪鞦韆！'] },
      { cast: { hmz: { x: 95, expr: 'happy', pose: 'idle' }, isshin: { x: 110, expr: 'happy' } }, auto: 1800 },
      { narr: '從那天起，猴丸子有了第一位朋友，也是最溫柔的小姐姐。兩隻小猴子總是形影不離。', fx: 'petals' },
    ] };
    case 'isshin2': {
      // 爬背景左邊那棵大樹：T 是各季樹幹位置，樹枝從樹幹往右長出來
      const T = [7, 10, 10, 16][ctx.season] || 10, B = 97;
      return { title: '一心姐姐教我爬樹', bg: 'park', steps: [
      { fade: 'black', narr: '大樹上結滿了果子。一心早就爬到高高的樹枝上了。', cast: { _branch: { x: T + 22, y: 68, z: 1, s: 1.1 }, isshin: { x: T + 32, y: B, expr: 'happy', prop: 'kaki', flip: true }, hmz: { x: T + 34, expr: 'idle', flip: true } } },
      { cast: { isshin: { expr: 'laugh', emo: '♪' } }, say: ['isshin', '弟弟～快上來！上面可以看到整座猴山喔！'] },
      { cast: { hmz: { expr: 'scared', anim: 'tremble', emo: '💦' } }, say: ['hmz', '好、好高喔……我會掉下去……'] },
      { cast: { isshin: { expr: 'idle' } }, say: ['isshin', '不要往下看，看著姐姐就好。手抓緊，腳踩穩，一步一步來。'] },
      { hold: true, narr: '猴丸子的腳在發抖……長按畫面，給牠勇氣！', then: (held) => held ? [
        { cast: { hmz: { x: T + 4, y: 0, expr: 'idle', dur: 1000 } }, auto: 1100 },
        { cast: { hmz: { y: 30, expr: 'climb', flip: true, anim: 'climbing', dur: 1400 } }, narr: '猴丸子深呼吸，抱住樹幹往上爬！' },
        { cast: { hmz: { y: 66, dur: 1400, anim: 'climbing' } }, say: ['isshin', '對對對！再一下下！你好棒！'] },
        { cast: { hmz: { x: T + 15, y: B, expr: 'laugh', flip: false, anim: 'hop', emo: '!' } }, say: ['hmz', '我爬上來了！姐姐，我自己爬上來了！'], fx: 'sparkle', sfx: 'level' },
      ] : [
        { cast: { isshin: { x: T + 4, y: 0, expr: 'happy', prop: null, dur: 1400 } }, say: ['isshin', '沒關係，姐姐陪你一起爬。我在你下面，你掉下來我接住你。'] },
        { cast: { hmz: { x: T + 4, y: 60, expr: 'climb', flip: true, anim: 'climbing', dur: 1800 }, isshin: { y: 22, dur: 1800, anim: 'climbing' } }, narr: '一心跟在後面，一步一步陪牠往上爬。' },
        { cast: { hmz: { x: T + 15, y: B, expr: 'laugh', flip: false, anim: 'hop' }, isshin: { x: T + 32, y: B, prop: 'kaki', flip: true } }, say: ['hmz', '我們爬上來了！'], fx: 'sparkle', sfx: 'level' },
      ] },
      { cast: { hmz: { expr: 'sit', anim: null, flip: false }, isshin: { x: T + 32, y: B, expr: 'sit', flip: true } }, cam: { z: 1.3, x: T + 24, y: 40 }, narr: '兩隻小猴子並肩坐在樹枝上。整座猴山都在腳下，風吹過來涼涼的。' },
      { cast: { isshin: { prop: null }, hmz: { prop: 'kaki', emo: '♥' } }, say: ['isshin', '來，這顆最大的果子給你，是爬上來的獎品！'] },
      { cast: { hmz: { expr: 'eat' } }, say: ['hmz', '好甜！……姐姐，下次換我摘給你。'], sfx: 'yum' },
      { cast: { isshin: { expr: 'laugh' } }, say: ['isshin', '好呀，我等你！'], fx: 'hearts' },
      { cam: 'reset', narr: '那天，猴丸子學會了爬樹。原來只要有人陪著，高高的地方也沒那麼可怕。' },
    ] };
    }
    case 'daishi': return { title: '冒險家大石', bg: 'park', steps: [
      { fade: 'black', narr: '猴丸子在猴山散步。忽然，頭頂的樹葉沙沙作響……', cast: { hmz: { x: 38, expr: 'idle' } } },
      { cast: { hmz: { expr: 'surprise', emo: '?' } }, say: ['daishi', '喝呀——！'], sfx: 'whoosh' },
      { cast: { daishi: { x: -20, y: 130, expr: 'laugh', anim: 'spin' } }, auto: 50 },
      { cast: { daishi: { x: 70, y: 0, dur: 1000, anim: 'spin' } }, auto: 1100 },
      { shake: true, cast: { daishi: { expr: 'happy', flip: true, anim: 'hop' }, hmz: { expr: 'scared', anim: 'hop', emo: '!' } }, narr: '一隻小猴子抓著藤蔓從天而降，咚！一聲落在猴丸子面前。' },
      { cast: { daishi: { expr: 'laugh', emo: '♪' } }, say: ['daishi', '嘿嘿，嚇到你了吧！我是大石，猴山最勇敢的冒險家！'] },
      { cast: { daishi: { expr: 'happy', x: 66 }, _branch: { x: 50, y: 72, z: 1, s: 1.15 }, _vine1: { x: 32, y: 0, z: 2 }, _vine2: { x: 68, y: 0, z: 2 } }, say: ['daishi', '我們來比賽！看到上面那根大樹枝了嗎？誰先爬上去，誰就是冒險隊長！'] },
      { cast: { hmz: { expr: 'scared', anim: 'tremble', emo: '💦' } }, say: ['hmz', '我……我怕高……'] },
      { cast: { hmz: { expr: 'idle' } }, narr: `猴丸子回頭看了看你。${ctx.owner}一直都在。` },
      { hold: true, narr: '長按畫面，替猴丸子加油！', then: (held) => held ? [
        { cast: { hmz: { x: grab(32), y: 60, expr: 'climb', anim: 'climbing', dur: 1500 }, daishi: { x: 68, y: 45, expr: 'surprise', anim: 'climbing', dur: 1500 } }, narr: '猴丸子一口氣往上爬！大石嚇了一跳，也趕快追上來。' },
        { cast: { hmz: { x: 32, y: 100, expr: 'laugh', anim: 'hop', emo: '!' }, daishi: { y: 100, expr: 'surprise' } }, say: ['hmz', '我先到了！'], fx: 'confetti', sfx: 'cheer' },
        { cast: { daishi: { expr: 'laugh', emo: '♪' } }, say: ['daishi', '哇哈哈，你很厲害嘛！說你怕高是騙人的吧！'] },
      ] : [
        { cast: { daishi: { x: 68, y: 100, expr: 'laugh', anim: 'climbing', dur: 1300 } }, narr: '大石咻咻咻地爬上了樹頂。' },
        { cast: { daishi: { expr: 'happy' } }, say: ['daishi', '加油！慢慢來，我在上面等你！'] },
        { cast: { hmz: { x: grab(32), y: 70, expr: 'climb', anim: 'climbing', dur: 2000 } }, auto: 2100 },
        { cast: { hmz: { x: 32, y: 100, expr: 'laugh', anim: null, dur: 500 } }, narr: '猴丸子咬著牙，慢慢地、慢慢地……也爬上來了！', sfx: 'level' },
        { cast: { hmz: { expr: 'laugh', emo: '!' }, daishi: { emo: '♪' } }, say: ['daishi', '你爬上來了！不放棄的傢伙最酷了！'], fx: 'confetti' },
      ] },
      { cast: { daishi: { expr: 'scared', anim: 'tremble', emo: '💦' } }, say: ['daishi', '……那個……其實……我不敢下去……'] },
      { cast: { hmz: { expr: 'surprise', emo: '?' } }, say: ['hmz', '咦？你不是最勇敢的冒險家嗎？'] },
      { cast: { daishi: { expr: 'sad' } }, say: ['daishi', '我每次都只會往上爬嘛……'] },
      { cast: { hmz: { expr: 'happy', pose: 'reach' } }, say: ['hmz', '那我們一起慢慢下去。抓著我的手！'] },
      { cast: { hmz: { x: 42, y: 0, pose: 'idle', expr: 'happy', dur: 1800 }, daishi: { x: 58, y: 0, expr: 'happy', dur: 1800 } }, auto: 1900 },
      { cast: { daishi: { expr: 'laugh', anim: 'hop', emo: '♥' } }, say: ['daishi', '哈哈！你是第一個知道我秘密的人。以後我們就是好兄弟了！'], fx: 'hearts' },
      { narr: '從那天起，猴丸子有了一起冒險的好兄弟。往上爬的時候大石帶頭，往下爬的時候換猴丸子帶路。' },
    ] };
    case 'momo': return { title: '愛吃的小桃', bg: 'park', steps: [
      { fade: 'black', narr: '「等一下——！我的桃子——！」遠遠傳來著急的叫聲。', cast: { hmz: { x: 30, expr: 'idle' } } },
      { cast: { _peach: { x: 112, y: 0 } }, auto: 50 },
      { cast: { _peach: { x: 45, dur: 1500, anim: 'roll' }, hmz: { expr: 'surprise', emo: '!' } }, narr: '一顆圓滾滾的桃子，一路滾到猴丸子腳邊。', sfx: 'whoosh' },
      { cast: { momo: { x: 115, expr: 'surprise', flip: true } }, auto: 50 },
      { cast: { momo: { x: 72, dur: 1000, anim: 'hop', emo: '💦' } }, say: ['momo', '呼、呼……我的桃子……'] },
      { cast: { _peach: { hide: true, anim: null }, hmz: { x: 40, pose: 'reach', prop: 'peach', expr: 'happy' } }, say: ['hmz', '嘰！給你。'] },
      { cast: { momo: { expr: 'laugh', anim: 'hop', emo: '♥' } }, say: ['momo', '哇～你人真好！我叫小桃，最喜歡吃東西了！'] },
      { cast: { momo: { expr: 'happy', x: 62 } }, say: ['momo', '你也喜歡吃東西嗎？什麼最好吃？'] },
      { cast: { hmz: { expr: 'laugh', pose: 'idle', prop: 'apple', emo: '♥' } }, say: ['hmz', '蘋果！紅紅的、甜甜的蘋果最好吃了！'] },
      { cast: { momo: { expr: 'surprise', emo: '!' } }, say: ['momo', '我也好喜歡蘋果！……那青菜呢？'] },
      { cast: { hmz: { expr: 'dislike', prop: null, emo: '💧' } }, say: ['hmz', '……菜菜……最討厭了……'] },
      { cast: { momo: { expr: 'laugh', anim: 'bounce' } }, say: ['momo', '哈哈哈！我也是！我們是一國的！'] },
      { cast: { momo: { expr: 'eat', prop: 'peach' }, hmz: { expr: 'eat', prop: 'peach', anim: 'nod' } }, cam: { z: 1.25, x: 50, y: 72 }, narr: '小桃把桃子分成兩半。兩隻小猴子坐在一起，吃得滿嘴都是桃子汁。', sfx: 'yum' },
      { cast: { momo: { expr: 'happy', prop: null }, hmz: { expr: 'happy', prop: null } }, say: ['momo', '我知道一個秘密的果子樹喔！以後好吃的，我都分你一半！'], fx: 'hearts' },
      { cam: 'reset', narr: '從那天起，猴丸子有了一起吃遍猴山的好朋友。' },
    ] };
    case 'kuri': return { title: '膽小的阿栗', bg: 'park', steps: [
      { fade: 'black', narr: '溜滑梯下面傳來小小的哭聲。', cast: { kuri: { x: 70, expr: 'sad', anim: 'tremble', flip: true } } },
      { cast: { hmz: { x: -15, expr: 'idle' } }, auto: 50 },
      { cast: { hmz: { x: 35, expr: 'surprise', emo: '?' } }, say: ['kuri', '嗚嗚……媽媽……媽媽不見了……'] },
      { cast: { hmz: { x: 48, expr: 'idle' } }, say: ['hmz', '你怎麼了？你一個人嗎？'] },
      { sfx: 'caw', cast: { _crow: { x: 110, y: 160, flip: true } }, auto: 50 },
      { cast: { _crow: { x: 82, y: 45, dur: 1100 }, kuri: { expr: 'scared', emo: '!', anim: 'shiver' } }, say: ['kuri', '哇啊！烏鴉！'] },
      { cast: { hmz: { expr: 'scared', anim: 'tremble', emo: '💦' } }, narr: '猴丸子也最怕烏鴉了……可是，阿栗比牠還要小。' },
      { hold: true, narr: '長按畫面，給猴丸子勇氣保護小小猴！', then: (held) => held ? [
        { cast: { hmz: { x: 62, expr: 'puff', anim: 'bigjump', emo: '💢' } }, say: ['hmz', '不准欺負他！走開！'], shake: true },
        { sfx: 'caw', cast: { _crow: { x: 140, y: 190, dur: 1000, flip: false } }, narr: '猴丸子張開雙手擋在阿栗前面，烏鴉嚇得飛走了！' },
      ] : [
        { cast: { hmz: { x: 62, expr: 'scared', pose: 'hug' } }, narr: '猴丸子雖然在發抖，還是緊緊抱住了阿栗。' },
        { sfx: 'caw', cast: { _crow: { x: 140, y: 190, dur: 1400, flip: false } }, narr: '烏鴉繞了一圈，覺得無趣，飛走了。' },
      ] },
      { cast: { _crow: { hide: true }, hmz: { x: 58, expr: 'happy', pose: 'hug', anim: null }, kuri: { expr: 'idle', anim: null } }, say: ['hmz', '不怕不怕，我陪你一起找媽媽。'] },
      { fade: 'black', cast: { hmz: { x: 40, pose: 'idle', expr: 'happy', flip: false }, kuri: { x: 58, expr: 'happy', flip: true } }, bg: 'park', narr: '猴丸子牽著阿栗，走遍了猴山。到了傍晚，終於在溫泉邊找到了阿栗的媽媽。', fx: 'sunset' },
      { cast: { kuri: { expr: 'happy', anim: 'hop', emo: '♥' } }, say: ['kuri', '謝謝哥哥！……我可以叫你哥哥嗎？以後可以跟著你玩嗎？'] },
      { cast: { hmz: { expr: 'laugh', pose: 'up', anim: 'hop', emo: '♪' } }, say: ['hmz', '好！以後換我當哥哥，保護你！'], fx: 'hearts' },
      { narr: '以前都是被照顧的猴丸子，第一次當了哥哥。阿栗需要幫忙的時候，記得點阿栗，讓猴丸子去照顧他喔。' },
    ] };
    case 'yama': return { title: '智者山爺爺', bg: 'park', steps: [
      { fade: 'black', narr: '猴山最高的大岩石上，住著最老的猴子——山爺爺。', fx: 'dusk', cast: { yama: { x: 68, expr: 'lie', flip: true, emo: 'zzz' } } },
      { cast: { hmz: { x: -15, expr: 'idle' } }, auto: 50 },
      { cast: { hmz: { x: 36, expr: 'idle', dur: 2200, anim: 'shiver' } }, narr: '猴丸子躡手躡腳地走過去……' },
      { cast: { yama: { expr: 'surprise', emo: '!' }, hmz: { expr: 'scared', anim: 'hop', emo: '!' } }, say: ['yama', '呵！是誰呀？'] },
      { cast: { yama: { expr: 'laugh' }, hmz: { expr: 'idle' } }, say: ['yama', '呵呵呵，原來是你。你就是那個很勇敢的小傢伙吧？'] },
      { cast: { hmz: { expr: 'sad', emo: '💧' } }, say: ['hmz', '我才不勇敢……我怕烏鴉、怕打雷、還怕高……'] },
      { cast: { yama: { expr: 'happy' } }, say: ['yama', '傻孩子。真正的勇敢，不是不害怕。'] },
      { cam: { z: 1.3, x: 55, y: 70 }, cast: { yama: { anim: 'nod', expr: 'teach' } }, say: ['yama', '而是害怕的時候，還願意站出來，保護你在乎的人。'] },
      { cast: { hmz: { expr: 'surprise', emo: '!' } }, say: ['hmz', '害怕的時候……還願意站出來……'] },
      { cam: 'reset', bg: 'night', fx: 'sparkle', cast: { hmz: { x: 40, expr: 'sit' }, yama: { x: 62, expr: 'sit' } }, narr: '天黑了，星星一顆一顆亮起來。' },
      { cast: { yama: { expr: 'point' } }, say: ['yama', '你看，那顆最亮的是許願星。爺爺小時候，也常常對著它許願要變勇敢。'] },
      { cast: { hmz: { expr: 'happy', emo: '♪' } }, say: ['hmz', '那我也要許願！'] },
      { cast: { yama: { expr: 'happy' } }, say: ['yama', '有空常來。爺爺教你認識猴山的花草、星星，還有好多好多故事。'], fx: 'hearts' },
      { narr: '從那天起，猴丸子多了一位最有智慧的老朋友。' },
    ] };
    case 'bully': {
      // 勇氣階段 lv：0 只會哭、1 小聲說不要、2 保護朋友、3 勇敢說不並提議分享
      const helpers = ['isshin', 'daishi', 'momo'].filter(has);
      const victim = has('kuri') ? 'kuri' : has('isshin') ? 'isshin' : null;
      const cast0 = { hmz: { x: 50, expr: 'eat', prop: 'apple' }, toge: { x: 118, expr: 'idle', flip: true }, ban: { x: -18, expr: 'idle' }, mao: { x: 128, expr: 'idle', flip: true } };
      const steps = [
        { fade: 'black', cast: cast0, narr: '猴丸子正開心地吃著蘋果……', sfx: 'yum' },
        { cast: { toge: { x: 75 }, ban: { x: 22 }, mao: { x: 90 }, hmz: { expr: 'scared', anim: 'tremble', emo: '!' } }, narr: '三隻猴子從兩邊圍了過來。' },
        { cast: { toge: { expr: 'puff', emo: '💢', anim: 'hop' } }, say: ['toge', '喂！這裡是黑爪家族的地盤！果子交出來！'] },
        { cast: { ban: { anim: 'bounce' }, mao: { anim: 'bounce', emo: '♪' } }, say: ['ban', '交出來交出來！'] },
        { hold: true, narr: '猴丸子好害怕……快長按畫面，給牠勇氣！', then: (held) => {
          const lv = Math.min(3, (ctx.braveLv || 0) + (held ? 1 : 0));
          ctx.result = lv;
          const leave = { toge: { x: 130, anim: null }, ban: { x: -40, anim: null }, mao: { x: 140, anim: null } };
          if (lv >= 3) return [
            { cast: { hmz: { expr: 'idle', anim: null } }, narr: '猴丸子深深吸了一口氣，站得直直的。' },
            { cam: { z: 1.2, x: 50, y: 70 }, cast: { hmz: { expr: 'puff', anim: 'hop', emo: '!' } }, say: ['hmz', '不可以！搶別人的東西是不對的。想吃的話，我們一起分享就好呀！'] },
            { cast: { toge: { expr: 'surprise', emo: '?' }, ban: { anim: null }, mao: { anim: null } }, say: ['toge', '……你、你不怕我們？'] },
            { cast: { hmz: { expr: 'happy', pose: 'reach', x: 58 } }, say: ['hmz', '這顆給你。下次想吃，直接跟我說就好。'] },
            { cam: 'reset', cast: Object.assign({ hmz: { pose: 'idle', prop: null }, toge: { prop: 'apple', x: 130 } }, { ban: leave.ban, mao: leave.mao }), narr: '刺頭愣了一下，拿著蘋果走了。猴丸子沒有打架，卻用勇氣贏了。', fx: 'hearts' },
          ];
          if (lv === 2) {
            const r = [];
            if (victim) r.push({ cast: { [victim]: { x: -20, expr: 'idle' } }, auto: 50 }, { cast: { [victim]: { x: 26, expr: 'scared', anim: 'tremble', emo: '💦' }, ban: { x: 8, anim: null }, hmz: { x: 50, anim: null } }, say: ['mao', '那邊那個小不點，你的也交出來！'] });
            r.push(
              { cast: { hmz: { x: victim ? 40 : 45, expr: 'puff', pose: 'up', anim: 'bigjump', emo: '💢' } }, say: ['hmz', victim ? '不准欺負我的朋友！' : '不准搶！這是大家的果子！'], shake: true },
              { cast: { toge: { expr: 'surprise', emo: '!' }, ban: { expr: 'surprise' } }, narr: '猴丸子張開雙手擋在前面，腳還在發抖，但一步也沒有退。' },
              { say: ['toge', '……哼，算了，我們走！'], cast: leave },
              { cast: { hmz: { expr: 'happy', pose: 'idle' }, ...(victim ? { [victim]: { expr: 'happy', anim: 'hop', emo: '♥' } } : {}) }, say: [victim || 'hmz', victim ? '猴丸子，謝謝你保護我！' : '我……我做到了！'], fx: 'hearts' });
            return r;
          }
          if (lv === 1) {
            const r = [
              { cast: { hmz: { expr: 'scared', anim: null } }, say: ['hmz', '不、不要……這是我的……'] },
              { cast: { toge: { expr: 'happy', emo: '♪' } }, say: ['toge', '哈哈，你聲音在發抖耶！'] },
            ];
            if (helpers.length) r.push(
              { cast: { [helpers[0]]: { x: -20, expr: 'puff' } }, auto: 50 },
              { cast: { [helpers[0]]: { x: 28, expr: 'puff', anim: 'hop', emo: '💢' }, hmz: { x: 55 }, ban: { x: -30 } }, say: [helpers[0], '牠說不要，你們沒聽到嗎！'] },
              { cast: leave, say: ['toge', '哼！我們走！'] },
              { cast: { hmz: { expr: 'happy' }, [helpers[0]]: { expr: 'happy', emo: '♪' } }, say: [helpers[0], '你剛剛有說「不要」耶，好勇敢！'] });
            else r.push(
              { cast: Object.assign({ hmz: { expr: 'sad', prop: null } }, leave, { toge: { x: 130, prop: 'apple' } }), narr: '蘋果還是被搶走了。' },
              { cast: { hmz: { expr: 'idle' } }, narr: '可是這一次，猴丸子沒有哭。牠第一次說出了「不要」。' });
            return r;
          }
          if (helpers.length) {
            const h = helpers[0];
            const r = [{ cast: { [h]: { x: -20, expr: 'puff' } }, auto: 50 }, { cast: { [h]: { x: 30, expr: 'puff', anim: 'hop', emo: '💢' }, ban: { x: -30 }, hmz: { x: 55, anim: null } }, say: [h, h === 'isshin' ? '不可以欺負我弟弟！' : '不可以欺負猴丸子！'] }];
            if (helpers[1]) r.push({ cast: { [helpers[1]]: { x: -20 } }, auto: 50 }, { cast: { [helpers[1]]: { x: 14, expr: 'puff', anim: 'hop' } }, say: [helpers[1], '對！我們會保護牠！'] });
            r.push(
              { cast: { toge: { expr: 'sad', emo: '💦' } }, say: ['toge', '哼……他們人好多。我們走！'] },
              { cast: Object.assign({ hmz: { expr: 'sad', emo: '💧' } }, leave), say: [h, h === 'isshin' ? '乖，不哭不哭，姐姐在這裡。' : '你沒事吧？有我們在，不要怕。'] },
              { cast: { hmz: { expr: 'happy' } }, narr: '下次被欺負時，記得長按畫面給牠勇氣。猴丸子會慢慢學會保護自己。' });
            return r;
          }
          return [
            { cast: Object.assign({ hmz: { expr: 'sad', anim: 'tremble', prop: null, emo: '💧' } }, leave, { toge: { x: 130, prop: 'apple' } }), narr: '蘋果被搶走了。猴丸子一個人坐在角落掉眼淚。' },
            { cast: { hmz: { expr: 'sit', anim: null } }, narr: '多陪陪牠、給牠勇氣吧。每一次你在身邊，牠都會更勇敢一點。' },
          ];
        } },
      ];
      return { title: ['被欺負了', '小聲說「不要」', '保護朋友', '勇敢說不'][Math.min(3, ctx.braveLv || 0)], bg: 'park', steps };
    }
    case 'toge': {
      const pal = has('daishi') ? 'daishi' : has('isshin') ? 'isshin' : null;
      return { title: '救了刺頭', bg: 'forest', steps: [
        { card: '暴風雨的夜晚' },
        { fade: 'black', fx: 'rain', narr: '轟隆隆的雷聲中，森林深處傳來哭聲。', cast: { hmz: { x: 32, expr: 'scared' }, ...(pal ? { [pal]: { x: 14, expr: 'scared' } } : {}) } },
        { fx: 'thunder', shake: true, cast: { hmz: { expr: 'scared', anim: 'tremble', emo: '!' } }, say: ['hmz', '嗚……打雷了……'] },
        { fx: 'rain', cast: { toge: { x: 74, expr: 'sad', anim: 'shiver', flip: true }, _branch: { x: 70, y: -14, z: 300, s: 1.1 } }, say: ['toge', '好痛……誰來救救我……我的腳被樹枝壓住了……'] },
        { cast: pal ? { [pal]: { expr: 'surprise', emo: '!' } } : {}, say: [pal || 'hmz', '是刺頭！他以前常常欺負我們耶……'] },
        { cast: { hmz: { expr: 'idle', anim: null } }, narr: '猴丸子想起山爺爺說過的話：「真正的勇敢，是害怕的時候，還願意站出來。」' },
        { hold: true, narr: '雷好可怕……可是刺頭受傷了。長按畫面，給猴丸子勇氣！', then: (held) => held ? [
          { cast: { hmz: { x: 52, expr: 'puff', emo: '💢', dur: 1200 } }, say: ['hmz', '他受傷了！我們要救他！'] },
        ] : [
          { cast: pal ? { [pal]: { x: 22, expr: 'puff', pose: 'reach' } } : {}, say: [pal || 'hmz', pal ? '一個人怕，兩個人就不怕了。我們一起去！' : '……我、我要去！'] },
          { cast: { hmz: { x: 52, expr: 'puff', dur: 1400 }, ...(pal ? { [pal]: { x: 34, pose: 'idle' } } : {}) }, narr: '大家手牽著手，頂著大雨走過去。' },
        ] },
        { cast: { _branch: { x: 96, y: 0, s: 1, dur: 900, anim: 'roll' }, hmz: { pose: 'reach', expr: 'puff', anim: 'shake' } }, narr: '猴丸子用盡全身的力氣，把壓住刺頭的樹枝推開了！', sfx: 'whoosh', shake: true },
        { cast: { _branch: { hide: true, anim: null }, toge: { expr: 'surprise', anim: null, emo: '?' }, hmz: { pose: 'idle', expr: 'idle' } }, say: ['toge', '……你為什麼要救我？我以前那樣欺負你……'] },
        { cast: { hmz: { expr: 'happy' } }, say: ['hmz', '因為你受傷了呀。受傷的時候，一個人一定很可怕吧？'] },
        { cast: { toge: { expr: 'sad', emo: '💧' } }, narr: '刺頭的眼淚，和雨水一起掉了下來。' },
        { cast: { hmz: { x: 66, pose: 'hug', expr: 'puff' }, toge: { x: 72, hat: 'bandage' } }, say: ['hmz', '來，我背你回家！'] },
        { cast: { hmz: { x: 130, dur: 3000 }, toge: { x: 136, dur: 3000 }, ...(pal ? { [pal]: { x: 118, dur: 3000 } } : {}) }, narr: '猴丸子背著刺頭，一步一步走回猴山。', fx: 'rain' },
        { card: '第二天早上' },
        { fade: 'black', bg: 'park', fx: 'sparkle', cast: { hmz: { x: 36, expr: 'idle', pose: 'idle', flip: false }, toge: { hide: true, x: 130 }, ...(pal ? { [pal]: { x: 16, expr: 'idle', flip: false } } : {}) }, narr: '雨停了，太陽出來了。猴山的草地亮晶晶的。' },
        { cast: { boss: { x: 125, expr: 'idle', flip: true } }, auto: 50 },
        { cast: { boss: { x: 80, expr: 'idle', dur: 1800 }, hmz: { expr: 'scared', emo: '!' } }, say: ['boss', '……你就是猴丸子？'] },
        { cast: { toge: { x: 58, hide: false, expr: 'happy', flip: true, hat: 'bandage' } }, say: ['toge', '老爸，就是他！昨天晚上就是他救了我！'] },
        { cast: { boss: { expr: 'sad', anim: 'bow' } }, say: ['boss', '謝謝你救了我的兒子。以前是我們黑爪家族不對……對不起。'] },
        { cast: { ban: { x: 120, y: 34, s: 0.85, flip: true, prop: 'chestnut' }, mao: { x: 135, y: 34, s: 0.85, flip: true, prop: 'apple' } }, auto: 50 },
        { cast: { ban: { x: 46, expr: 'surprise', anim: 'bow', dur: 2000 }, mao: { x: 68, expr: 'idle', anim: 'bow', dur: 2000 } }, say: ['ban', '對不起！以前搶了你們的果子！這些……還給你們！'] },
        { cast: { hmz: { expr: 'happy', emo: '♥' } }, say: ['hmz', '沒關係！大家一起吃，比一個人吃好吃多了！'] },
        { cast: { toge: { expr: 'shy', emo: '💦' } }, say: ['toge', '猴丸子……我、我們可以當朋友嗎？'] },
        { cam: { z: 1.2, x: 50, y: 70 }, cast: { hmz: { expr: 'laugh', pose: 'up', anim: 'hop' } }, say: ['hmz', '當然可以！'], fx: 'confetti', sfx: 'cheer' },
        { cam: 'reset', cast: { boss: { expr: 'happy' }, mao: { expr: 'happy', anim: 'bounce' }, ban: { anim: 'bounce' } }, say: ['boss', '從今天起，黑爪家族也會一起守護猴山的大家！'], fx: 'hearts' },
        { narr: '從那天起，再也沒有猴子被欺負了。黑爪家族成為了猴山最可靠的好夥伴。' },
      ] };
    }
    case 'propose': return { title: '楓樹下的約定', bg: 'park', season: 2, steps: [
      { fade: 'black', fx: 'sunset', narr: '秋天的黃昏，楓葉紅了整座猴山。猴丸子一個人在楓樹下走來走去。', cast: { hmz: { x: 40, expr: 'idle', prop: 'ring' } } },
      { cast: { hmz: { x: 62, dur: 1400 } }, auto: 1500 },
      { cast: { hmz: { x: 38, dur: 1400 } }, auto: 1500 },
      { cast: { hmz: { expr: 'scared', emo: '💦' } }, say: ['hmz', '要說什麼……「一心，請你……」不對不對……'] },
      { cast: { isshin: { x: 120, expr: 'happy', flip: true } }, auto: 50 },
      { cast: { isshin: { x: 66, dur: 1600, emo: '?' } }, say: ['isshin', '猴丸子？你約我來這裡，有什麼事呀？'] },
      { cast: { hmz: { expr: 'surprise', emo: '!', anim: 'hop' } }, say: ['hmz', '一、一心……'] },
      { hold: true, narr: '猴丸子緊張得說不出話來……長按畫面，給牠最後一點勇氣！', then: (held) => [
        held ? { cast: { hmz: { expr: 'idle', anim: 'nod' } }, narr: '猴丸子深深吸了一口氣。', fx: 'sparkle' } : { cast: { isshin: { expr: 'happy', anim: 'nod' } }, say: ['isshin', '慢慢說，我在聽。'] },
        { cam: { z: 1.3, x: 52, y: 70 }, fx: 'leaves', cast: { hmz: { x: 48, pose: 'reach', expr: 'happy' } }, say: ['hmz', '從我還是小寶寶的時候，你就一直保護我、陪著我。'] },
        { say: ['hmz', '以後……換我一直陪著你、保護你。一心，你願意和我組成一個家嗎？'] },
        { cast: { isshin: { expr: 'sad', emo: '💧' } }, narr: '一心的眼眶紅了。' },
        { cast: { isshin: { expr: 'love', anim: 'hop', emo: '♥', hat: 'ring' }, hmz: { prop: null, pose: 'idle', expr: 'love' } }, say: ['isshin', '……好！我願意！'], fx: 'hearts', sfx: 'heart' },
        { cast: { hmz: { x: 52, pose: 'hug' }, isshin: { x: 60 } }, say: ['isshin', '笨蛋，我等這句話好久了。'], fx: 'hearts' },
        { cam: 'reset', narr: '楓葉一片一片落下，像是在替他們鼓掌。' },
      ] },
    ] };
    case 'wedding': {
      const guests = ['daishi', 'momo', 'kuri', 'yama'].filter(has);
      const GP = { daishi: { x: 18, y: 28 }, kuri: { x: 32, y: 22 }, momo: { x: 82, y: 28, flip: true }, yama: { x: 50, y: 44, s: 0.72, z: 1 } };
      const gcast = {}; guests.forEach((g) => { gcast[g] = Object.assign({ s: 0.85, expr: 'happy' }, GP[g]); });
      const bride = { x: -20, expr: 'love', hat: 'veil', prop: 'bouquet' };
      const steps = [
        { card: '猴山的婚禮' },
        { fade: 'white', fx: 'petals', cast: Object.assign({ hmz: { x: 60, expr: 'idle', hat: 'crown' } }, gcast), narr: '春天，櫻花開得最美的那天。猴山的大家都來了。' },
      ];
      if (has('momo')) steps.push({ cast: { momo: { prop: 'cake', anim: 'hop', emo: '♪' } }, say: ['momo', '我做了好大的蘋果蛋糕！等一下大家一起吃～'] });
      if (has('daishi')) steps.push({ cast: { daishi: { expr: 'laugh' }, hmz: { expr: 'scared', emo: '💦', anim: 'shiver' } }, say: ['daishi', '喂喂，新郎官，你的腳在發抖耶！'] });
      if (has('kuri')) steps.push({ cast: { kuri: { anim: 'bounce', emo: '♥' }, hmz: { anim: null } }, say: ['kuri', '哥哥今天好帥！'] });
      steps.push(
        { cast: { hmz: { expr: 'happy', anim: null } }, say: ['hmz', '我、我才沒有緊張……'] },
        { cast: { isshin: bride }, sfx: 'bells', auto: 50 },
        { cam: { z: 1.15, x: 40, y: 70 }, cast: { isshin: { x: 40, dur: 3200 } }, narr: '一心戴著櫻花頭紗，一步一步走了過來。', fx: 'petals' },
        { cast: { hmz: { expr: 'surprise', emo: '♥', flip: true } }, say: ['hmz', '……好漂亮。'] },
        { cast: { isshin: { expr: 'shy' } }, say: ['isshin', '不要一直盯著看啦……'] },
        { cam: 'reset', cast: { yama: { anim: 'nod', expr: 'bless' } }, say: [has('yama') ? 'yama' : 'hmz', has('yama') ? '呵呵。今天，就由爺爺來替你們證婚。' : '大家，謝謝你們來。'] },
        { cast: { hmz: { x: 44, flip: false, expr: 'idle' }, isshin: { x: 58, flip: true, expr: 'love' } }, say: [has('yama') ? 'yama' : 'isshin', has('yama') ? '猴丸子，你願意一輩子陪著一心，開心的時候一起笑，難過的時候一起哭嗎？' : '我們要永遠在一起喔。'] },
        { cam: { z: 1.35, x: 50, y: 66 }, cast: { hmz: { expr: 'love', anim: 'nod' } }, say: ['hmz', '我願意。一心小時候保護了我，以後換我保護你。'] },
        { cast: { isshin: { expr: 'love', anim: 'nod', emo: '♥' } }, say: ['isshin', '我也願意。……我的小弟弟，終於長大了呢。'] },
        { cast: { hmz: { expr: 'heart', x: 46 }, isshin: { x: 56 } }, fx: 'hearts', sfx: 'heart', narr: '兩隻猴子靠在一起，比了一個大大的愛心。' },
        { cam: 'reset', fx: 'confetti', sfx: 'cheer', cast: Object.fromEntries(guests.map((g) => [g, { anim: 'bounce', expr: g === 'yama' ? 'laugh' : 'laugh' }])), narr: '「恭喜——！」全猴山的歡呼聲，傳得好遠好遠。' },
      );
      if (ctx.reconciled) steps.push(
        { cast: { toge: { x: 125, y: 30, s: 0.85, expr: 'happy', flip: true, prop: 'basket' }, boss: { x: 140, y: 36, s: 0.8, expr: 'happy', flip: true } }, auto: 50 },
        { cast: { toge: { x: 66, dur: 1800 }, boss: { x: 90, dur: 1800 }, ...(has('momo') ? { momo: { x: 80, y: 10, anim: null } } : {}) }, say: ['toge', '等一下！黑爪家族送上滿滿一籃果子當賀禮！'] },
        { cast: { boss: { anim: 'bow' } }, say: ['boss', '恭喜你們。猴山能有你們，真好。'] });
      steps.push(
        { cast: { isshin: { x: 56, prop: null, anim: 'hop' }, _bouquet: { x: 56, y: 40 } }, say: ['isshin', '要丟捧花囉！一、二、三——！'] },
        { cast: { _bouquet: { x: has('momo') ? 72 : 30, y: 140, dur: 700, anim: 'roll' } }, auto: 750, sfx: 'whoosh' },
        { cast: { _bouquet: { x: has('momo') ? 80 : 30, y: 60, dur: 600, anim: 'roll' } }, auto: 600 },
      );
      if (has('momo')) steps.push(
        { cast: { _bouquet: { hide: true, anim: null }, momo: { prop: 'bouquet', expr: 'surprise', emo: '!', anim: 'hop' } }, say: ['momo', '咦？接、接到了！下一個結婚的是我嗎？'] },
        { cast: { momo: { expr: 'laugh' }, ...(has('daishi') ? { daishi: { expr: 'surprise', emo: '!', anim: 'hop' } } : {}) }, narr: has('daishi') ? '不知道為什麼，大石的臉突然紅了。' : '大家都笑成一團。', fx: 'hearts' });
      else steps.push({ cast: { _bouquet: { hide: true, anim: null }, hmz: { expr: 'laugh' } }, narr: '捧花飛上了天，大家都笑成一團。', fx: 'hearts' });
      steps.push(
        { card: '那天晚上' },
        { fade: 'black', bg: 'night', fx: 'fireworks', cast: { hmz: { x: 44, expr: 'laugh', anim: 'dance', prop: null }, isshin: { x: 58, expr: 'laugh', anim: 'dance' }, _bouquet: { hide: true }, ...Object.fromEntries(guests.filter((g) => g !== 'yama').map((g) => [g, { anim: 'dance', prop: null, y: 26 }])) }, narr: '夜空開滿了煙火。大家圍成一圈，跳舞跳到好晚好晚。' },
        { cast: { hmz: { anim: null, expr: 'love' }, isshin: { anim: null, expr: 'love' } }, say: ['isshin', '猴丸子，以後的每一個春夏秋冬，都要一起過喔。'], fx: 'fireworks' },
        { cam: { z: 1.3, x: 50, y: 66 }, cast: { hmz: { pose: 'up', expr: 'love', emo: '♥' } }, say: ['hmz', `嗯！還有${ctx.owner}也要一直一起！`], fx: 'hearts' },
        { cam: 'reset', narr: '在全猴山的祝福下，猴丸子和一心結婚了。' },
      );
      return { title: '猴山的婚禮', bg: 'park', season: 0, steps };
    }
    case 'babyborn': return { title: '寶寶出生', bg: 'park', season: 0, steps: [
      { fade: 'white', narr: '又一個春天，櫻花再次盛開。', fx: 'petals', cast: { hmz: { x: 26, expr: 'idle' }, isshin: { x: 62, expr: 'sit', flip: true } } },
      { cast: { hmz: { x: 40, dur: 1200, expr: 'surprise', emo: '?' } }, say: ['isshin', '猴丸子，你過來看……'] },
      { cast: { baby: { x: 52, expr: 'sleep', s: 0.9 } }, narr: '一心的懷裡，躺著一隻小小的、軟軟的小猴子。' },
      { cam: { z: 1.35, x: 50, y: 70 }, cast: { hmz: { expr: 'surprise', anim: 'hop', emo: '!' } }, say: ['hmz', '是……我們的寶寶！'], sfx: 'sparkle' },
      { cast: { baby: { expr: 'happy', anim: 'hop' }, hmz: { emo: '♥' } }, say: ['baby', '嘰！'] },
      { cast: { hmz: { x: 44, expr: 'love', pose: 'hug' } }, say: ['hmz', '歡迎你來到猴山。我們會好好保護你的。'], fx: 'hearts' },
      { cam: 'reset', cast: { hmz: { pose: 'idle' }, isshin: { expr: 'love' } }, say: ['isshin', '你看，牠的眼睛跟你一模一樣。'] },
      { narr: '小時候被大家守護的猴丸子，現在也有了要守護的家人。', fx: 'petals' },
    ] };
    case 'finale': {
      const row = { daishi: { x: 18, y: 30 }, kuri: { x: 32, y: 34 }, yama: { x: 50, y: 42, s: 0.72 }, momo: { x: 68, y: 34, flip: true }, toge: { x: 84, y: 30, flip: true }, boss: { x: 96, y: 38, s: 0.75, flip: true } };
      const back = {}; for (const [k, v] of Object.entries(row)) if (has(k) || ['yama', 'toge', 'boss'].includes(k) && (k !== 'toge' && k !== 'boss' || ctx.reconciled)) back[k] = Object.assign({ s: 0.85, expr: 'happy', z: 1 }, v);
      return { title: '大結局：全猴山的溫泉', bg: 'onsen', season: 3, steps: [
        { card: '大結局' },
        { fade: 'black', narr: '冬天的夜晚，下著靜靜的雪。', fx: 'snow', cast: { hmz: { x: 40, expr: 'happy' }, isshin: { x: 62, expr: 'happy', flip: true }, baby: { x: 51, expr: 'sleep', s: 0.9 } } },
        { cast: Object.fromEntries(Object.entries(back).map(([k, v]) => [k, Object.assign({}, v, { hide: true })])), auto: 50 },
        { cast: Object.fromEntries(Object.keys(back).map((k) => [k, { hide: false }])), narr: '猴山的大家，一個接一個泡進了暖呼呼的溫泉裡。', fx: 'snow' },
        ...(back.toge ? [{ cast: { toge: { anim: 'hop', emo: '♪' } }, say: ['toge', '這裡最暖的位置讓給寶寶！'] }] : []),
        ...(back.momo ? [{ cast: { momo: { expr: 'eat', prop: 'kaki' } }, say: ['momo', '泡溫泉配柿子，最棒了～'] }] : []),
        { cast: { yama: { anim: 'nod', expr: 'bless' } }, say: ['yama', '大家能這樣和睦相處，真好啊。'] },
        { cast: { baby: { expr: 'happy', anim: 'hop' } }, say: ['baby', '嘰！嘰！'] },
        { cam: { z: 1.3, x: 50, y: 68 }, cast: { hmz: { expr: 'love', pose: 'up', emo: '♥' } }, say: ['hmz', `${ctx.owner}，謝謝你一直陪著我。是你給了我勇氣。`] },
        { cam: 'reset', fx: 'fireworks', cast: Object.assign({ hmz: { pose: 'idle', expr: 'laugh' } }, Object.fromEntries(Object.keys(back).map((k) => [k, { anim: 'bounce' }]))), narr: '雪夜裡，大家一起抬頭看煙火。' },
        { narr: '猴丸子的幸福故事——完。\n（遊戲會繼續，你可以一直陪著猴丸子一家喔。）', fx: 'hearts' },
      ] };
    }
  }
  return null;
}

const STORY_LIST = ['birth', 'isshin', 'isshin2', 'firstword', 'explore', 'sports', 'fest0', 'daishi', 'fest1', 'bully', 'fest2', 'fest3', 'momo', 'kuri', 'yama', 'toge', 'date0', 'date1', 'date2', 'date3', 'propose', 'wedding', 'babyborn', 'finale'];
const STORY_TITLE = { firstword: '第一次叫你', explore: '和大石去探險', sports: '猴山運動會', date0: '約會：一起看夕陽', date1: '約會：溫泉散步', date2: '約會：一起數星星', date3: '約會：楓葉下的心意', fest0: '春天的賞花會', fest1: '夏日祭的煙火', fest2: '中秋賞月', fest3: '新年的溫泉', birth: '猴丸子誕生', isshin: '初遇一心', isshin2: '一心姐姐教我爬樹', wedding: '猴山的婚禮', daishi: '冒險家大石', bully: '被欺負與朋友相救', momo: '愛吃的小桃', kuri: '膽小的阿栗', yama: '智者山爺爺', toge: '救了刺頭', propose: '楓樹下的約定', babyborn: '寶寶出生', finale: '大結局：全猴山的溫泉' };

// 播放器（劇情動畫）
// 角色 cast[id] 可用：x（0~100 左右）、y（往上抬高 %）、s（大小倍率）、flip、expr、pose、anim、
//   emo（頭上符號：! ? ♥ 💢 💧 ♪ … zzz 💦）、prop（手上道具，null 拿掉）、hat（頭上道具）、dur（移動毫秒）、back（倒退走，不轉身）、hide
//   id 以 _ 開頭的是場景物件（_crow 烏鴉、_peach 桃子……），同樣可以移動
// 鏡頭 step：cam {z, x, y}、shake、fade（'black'|'white' 從黑/白淡入）、card（全黑字卡）、bg/season（換場景）、auto（毫秒後自動下一步）、sfx
const StoryPlayer = (() => {
  let el, world, stage, box, nameEl, textEl, veil, cast = {}, steps = [], i = 0, done = null, ctx = null, story = null, busy = false, autoT = 0;
  const walkers = {};
  // 各角色身高佔圖片高度的比例（用來算頭頂位置）
  const H = { hmz: { baby: 0.68, child: 0.83, teen: 0.88, adult: 0.91 }, isshin: { child: 0.83, teen: 0.85, adult: 0.88 }, daishi: { child: 0.83, teen: 0.86, adult: 0.91 }, momo: { child: 0.81, teen: 0.84, adult: 0.87 }, kuri: 0.74, baby: 0.66, yama: 0.86, boss: 0.9, toge: 0.86, ban: 0.84, mao: 0.84 };
  const LYING = ['lie', 'lie2', 'back', 'prone', 'sleep'];
  function heightOf(id, o) {
    const h = H[id]; let v = typeof h === 'number' ? h : h ? (h[actorKey(id, o).stage] || h.child || 0.85) : 0.85;
    if (LYING.includes(o.expr)) v *= 0.55; else if (['sit', 'squat'].includes(o.expr)) v *= 0.8;
    return v;
  }

  // ---------- 場景物件 ----------
  const sakura = (r = 9) => flowerSVG(10, 10, r, '#ffc2d4', '#ff8fb1');
  const OBJ = {
    crow: () => (window.crowHTML && crowHTML()) || `<svg viewBox="0 0 100 60" class="flap"><path d="M10 30 Q30 5 50 28 Q70 5 90 30 Q70 22 55 34 L60 48 L50 42 L40 48 L45 34 Q30 22 10 30Z" fill="#1d1a22"/><circle cx="50" cy="30" r="9" fill="#1d1a22"/><path d="M57 29 l10 3 l-10 3Z" fill="#555"/><circle cx="53" cy="27" r="2" fill="#ff5a3c"/></svg>`,
    flower: () => `<svg viewBox="0 0 20 20">${sakura()}</svg>`,
    bouquet: () => `<svg viewBox="0 0 40 50"><path d="M14 26 L20 48 L26 26Z" fill="#7cc36a"/><path d="M15 34 L25 34" stroke="#fff" stroke-width="3"/>${flowerSVG(13, 16, 7, '#ffc2d4', '#ff8fb1')}${flowerSVG(27, 16, 7, '#fff', '#ffd34d')}${flowerSVG(20, 9, 7, '#ff9fbf', '#ffd34d')}${flowerSVG(20, 22, 6, '#ffe08a', '#ff9a3c')}</svg>`,
    crown: () => `<svg viewBox="0 0 60 26"><path d="M6 18 Q30 26 54 18" stroke="#6cbf5a" stroke-width="4" fill="none"/>${[[8, 15, '#ffc2d4'], [19, 19, '#fff'], [30, 20, '#ff9fbf'], [41, 19, '#ffe08a'], [52, 15, '#ffc2d4']].map(([x, y, c]) => flowerSVG(x, y, 5.5, c, '#ffb13c')).join('')}</svg>`,
    veil: () => `<svg viewBox="0 0 80 90"><path d="M14 16 Q40 -2 66 16 L80 86 Q40 76 0 86Z" fill="#fff" opacity=".75"/>${[[20, 14, '#fff'], [32, 8, '#ffc2d4'], [48, 8, '#fff'], [60, 14, '#ffc2d4'], [40, 6, '#ffe08a']].map(([x, y, c]) => flowerSVG(x, y, 5, c, '#ffb13c')).join('')}</svg>`,
    sakura: () => `<svg viewBox="0 0 20 20">${sakura(7)}</svg>`,
    ring: () => `<svg viewBox="0 0 40 40"><circle cx="20" cy="24" r="11" fill="none" stroke="#6cbf5a" stroke-width="3"/>${flowerSVG(20, 12, 6, '#fff', '#ffd34d')}</svg>`,
    leaf: () => `<svg viewBox="0 0 40 40"><path d="M20 4 L24 14 L34 10 L29 20 L38 26 L26 27 L20 37 L14 27 L2 26 L11 20 L6 10 L16 14Z" fill="#e8543b"/><path d="M20 37 V16" stroke="#a83220" stroke-width="2"/></svg>`,
    branch: () => `<svg viewBox="0 0 120 30"><path d="M2 18 Q60 8 118 16" stroke="#6b4a2b" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M40 13 q8 -12 18 -10 M80 13 q6 10 16 10" stroke="#6b4a2b" stroke-width="4" fill="none"/><ellipse cx="60" cy="4" rx="9" ry="5" fill="#6cbf5a"/><ellipse cx="96" cy="24" rx="9" ry="5" fill="#6cbf5a"/></svg>`,
    vine: () => `<svg viewBox="0 0 20 200" preserveAspectRatio="none"><path d="M10 0 Q4 50 10 100 Q16 150 10 200" stroke="#5c8f3a" stroke-width="4" fill="none"/>${[30, 80, 130, 175].map((y, k) => `<ellipse cx="${k % 2 ? 15 : 5}" cy="${y}" rx="5" ry="3" fill="#7cc36a"/>`).join('')}</svg>`,
    moon: () => `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#fff6c8" opacity=".25"/><circle cx="50" cy="50" r="36" fill="#ffe9a0"/><circle cx="40" cy="42" r="6" fill="#f2d27a"/><circle cx="60" cy="60" r="8" fill="#f2d27a"/></svg>`,
    star: () => `<svg viewBox="0 0 40 40"><path d="M20 2 L25 15 L39 15 L28 24 L32 38 L20 30 L8 38 L12 24 L1 15 L15 15Z" fill="#ffe27a"/></svg>`,
    basket: () => `<svg viewBox="0 0 80 60">${[[22, 22, '#e8463b'], [40, 16, '#ffad33'], [58, 22, '#e8463b'], [31, 10, '#ff9e80'], [50, 8, '#a2683a']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="11" fill="${c}"/>`).join('')}<path d="M6 26 H74 L66 58 H14Z" fill="#c98b4e"/><path d="M10 36 H70 M12 46 H68" stroke="#9a6534" stroke-width="3"/></svg>`,
    lantern: () => `<svg viewBox="0 0 30 50"><line x1="15" y1="0" x2="15" y2="8" stroke="#555" stroke-width="2"/><ellipse cx="15" cy="26" rx="13" ry="17" fill="#ff7a59"/><ellipse cx="15" cy="26" rx="8" ry="12" fill="#ffd38a" opacity=".7"/><rect x="9" y="7" width="12" height="4" fill="#333"/><rect x="9" y="41" width="12" height="4" fill="#333"/></svg>`,
    cake: () => `<svg viewBox="0 0 60 60"><rect x="8" y="30" width="44" height="22" rx="4" fill="#fff2e0"/><rect x="14" y="14" width="32" height="18" rx="4" fill="#ffd6e2"/><path d="M8 34 Q14 40 20 34 Q26 40 32 34 Q38 40 44 34 Q50 40 52 34" stroke="#ff8fb1" stroke-width="3" fill="none"/>${[20, 30, 40].map((x) => `<circle cx="${x}" cy="12" r="4" fill="#e8463b"/>`).join('')}</svg>`,
    stream: () => `<svg viewBox="0 0 100 80" preserveAspectRatio="none"><defs><linearGradient id="stg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9cc9bd"/><stop offset=".5" stop-color="#558f93"/><stop offset="1" stop-color="#2e6672"/></linearGradient><filter id="stb"><feGaussianBlur stdDeviation=".6"/></filter></defs><polygon points="69.5,25.0 67.1,26.8 64.6,28.6 62.1,30.6 59.5,32.6 57.0,34.8 54.5,37.1 52.0,39.5 49.5,42.0 47.1,44.6 44.7,47.2 42.4,50.1 40.1,53.0 37.8,56.0 35.6,59.1 33.5,62.3 31.4,65.6 29.3,69.1 27.3,72.6 25.4,76.3 23.5,80.0 70.5,80.0 69.7,76.3 69.0,72.6 68.3,69.1 67.8,65.6 67.4,62.3 67.1,59.1 66.8,56.0 66.7,53.0 66.7,50.1 66.8,47.2 67.0,44.6 67.3,42.0 67.7,39.5 68.2,37.1 68.9,34.8 69.7,32.6 70.6,30.6 71.7,28.6 73.0,26.8 74.5,25.0" fill="#3d3220" opacity=".45" transform="translate(0 .8)" filter="url(#stb)"/><polygon points="69.5,25.0 67.1,26.8 64.6,28.6 62.1,30.6 59.5,32.6 57.0,34.8 54.5,37.1 52.0,39.5 49.5,42.0 47.1,44.6 44.7,47.2 42.4,50.1 40.1,53.0 37.8,56.0 35.6,59.1 33.5,62.3 31.4,65.6 29.3,69.1 27.3,72.6 25.4,76.3 23.5,80.0 70.5,80.0 69.7,76.3 69.0,72.6 68.3,69.1 67.8,65.6 67.4,62.3 67.1,59.1 66.8,56.0 66.7,53.0 66.7,50.1 66.8,47.2 67.0,44.6 67.3,42.0 67.7,39.5 68.2,37.1 68.9,34.8 69.7,32.6 70.6,30.6 71.7,28.6 73.0,26.8 74.5,25.0" fill="url(#stg)" opacity=".92" filter="url(#stb)"/>${[[66, 31, 2], [59, 38, 3], [55, 46, 4], [50, 55, 5], [46, 64, 6], [43, 74, 7], [56, 70, 5]].map(([x, y, w]) => `<path d="M${x - w} ${y} q${w / 2} -1 ${w} 0 t${w} 0" stroke="#e8fbff" stroke-width=".6" fill="none" opacity=".6"/>`).join('')}<ellipse cx="36" cy="58" rx="2.6" ry="1.3" fill="#7d7a70"/><ellipse cx="68" cy="44" rx="2" ry="1" fill="#8d8a80"/><ellipse cx="27" cy="76" rx="3" ry="1.5" fill="#6f6c63"/></svg>`,
    log: () => `<svg viewBox="0 0 100 24"><rect x="3" y="6" width="92" height="13" rx="6.5" fill="#8a5a32"/><path d="M8 9 H90" stroke="#a87444" stroke-width="2.5" stroke-linecap="round"/><path d="M20 15 h14 M50 14 h18 M74 16 h10" stroke="#6b4325" stroke-width="1.4" stroke-linecap="round"/><ellipse cx="92" cy="12.5" rx="4.5" ry="6.5" fill="#d2a06a"/><ellipse cx="92" cy="12.5" rx="2.4" ry="3.6" fill="none" stroke="#a87444"/><ellipse cx="30" cy="6.5" rx="5" ry="2" fill="#6cbf5a"/><ellipse cx="62" cy="6.8" rx="4" ry="1.7" fill="#7cc36a"/></svg>`,
    bandage: () => `<svg viewBox="0 0 40 20"><rect x="2" y="4" width="36" height="12" rx="6" fill="#ffe1c2" stroke="#e8b98a"/><rect x="14" y="4" width="12" height="12" fill="#f5cfa6"/></svg>`,
  };
  const FOODISH = ['apple', 'peach', 'kaki', 'chestnut', 'banana', 'berry', 'melon', 'imo'];
  function objHTML(k) {
    if (FOODISH.includes(k)) return window.foodHTML ? foodHTML(k) : `<svg viewBox="0 0 100 100">${foodSVG(k)}</svg>`;
    return OBJ[k] ? OBJ[k]() : '';
  }
  const OBJ_W = { stream: 100, log: 38, moon: 30, crow: 30, branch: 40, vine: 10, basket: 22, cake: 18, lantern: 8, bouquet: 11, star: 8 };

  function open(id, c, onDone) {
    ctx = c; story = buildStory(id, c);
    if (!story) { onDone && onDone(); return; }
    el = document.getElementById('story');
    world = el.querySelector('.st-world');
    stage = el.querySelector('.st-cast');
    box = el.querySelector('.st-box');
    nameEl = el.querySelector('.st-name');
    textEl = el.querySelector('.st-text');
    veil = el.querySelector('.st-veil');
    el.querySelector('.st-title').textContent = nameText(story.title);
    curBg = ''; setBg(story.bg, story.season ?? c.season, true);
    Object.keys(walkers).forEach(stopWalk);
    stage.innerHTML = ''; cast = {}; steps = story.steps; i = 0; done = onDone;
    world.style.transform = ''; world.classList.remove('shake');
    veil.className = 'st-veil'; veil.textContent = '';
    el.hidden = false; el.classList.add('show');
    Audio2.music(4);
    show();
  }
  let curBg = '', curSeason = 0;
  function setBg(kind, season, instant) {
    const k = kind + ':' + season;
    if (k === curBg) return;
    curBg = k; curSeason = season;
    const bg = el.querySelector('.st-bg');
    if (instant) { bg.innerHTML = `<div class="layer">${storyBgHTML(kind, season)}</div>`; return; }
    const d = document.createElement('div'); d.className = 'layer in'; d.innerHTML = storyBgHTML(kind, season);
    bg.appendChild(d);
    setTimeout(() => { while (bg.children.length > 1) bg.firstElementChild.remove(); d.classList.remove('in'); }, 900);
  }
  function actorKey(id, o) {
    const stg = id === 'isshin' ? (ctx.isshinStage || ctx.stage) : id === 'hmz' || ['daishi', 'momo', 'toge', 'ban', 'mao'].includes(id) ? ctx.stage : id === 'kuri' ? (ctx.kuriStage || 'baby') : undefined;
    return { id, stage: o.st || stg, expr: o.expr, pose: o.pose, extra: o.extra };
  }
  function bodyHTML(id, o) { return id[0] === '_' ? objHTML(id.slice(1).replace(/\d+$/, '')) : charHTML(actorKey(id, o)); }
  function canWalk(id) { return id === 'hmz' || id === 'yama' || (id === 'isshin' && window.isshinCanWalk && isshinCanWalk(ctx.isshinStage || ctx.stage)); }   // 山爺爺也有走路圖 yama_walk1/2
  function stopWalk(id) { if (walkers[id]) { clearInterval(walkers[id].iv); clearTimeout(walkers[id].to); delete walkers[id]; } }
  function paint(a, id, o, flip) {
    const inner = a.querySelector('.inner');
    inner.className = 'inner' + (flip ? ' flip' : '');
    const h = bodyHTML(id, o);
    if (inner._h !== h) {
      inner.innerHTML = h; inner._h = h;   // 用 JS 屬性記住，不寫進 HTML 屬性（正式環境會改寫網址）
      const img = inner.querySelector('img');
      if (img && id[0] !== '_') {
        // 圖載入失敗：先重試一次，再不行就改畫程式版的猴子，至少角色不會消失
        img.onerror = () => {
          if (!img._retry) { img._retry = 1; setTimeout(() => { img.src = img.getAttribute('src').split('?')[0] + '?r=' + Date.now(); }, 600); return; }
          if (window.console) console.warn('story image failed', img.getAttribute('src'));
          if (inner.contains(img) && typeof monkeySVG === 'function') { inner.innerHTML = monkeySVG(actorKey(id, o)); }
        };
      }
    }
  }
  function decor(a, id, o) {
    // 頭上道具、手上道具、表情符號，位置依角色身高計算
    const top = (1 - heightOf(id, o)) * 100;
    let h = '', hb = '';
    if (o.hat === 'veil') hb = `<span class="hat veil" style="top:${top - 4}%">${objHTML('veil')}</span>`;
    else if (o.hat) h += `<span class="hat ${o.hat}" style="top:${top - 2}%">${objHTML(o.hat)}</span>`;
    if (o.prop) h += `<span class="prop ${o.flip ? 'l' : ''}" style="top:${top + heightOf(id, o) * 100 * 0.42}%">${objHTML(o.prop)}</span>`;
    for (const [d, v] of [[a.querySelector('.decor.front'), h], [a.querySelector('.decor.back'), hb]]) if (d._h !== v) { d.innerHTML = v; d._h = v; }
    const em = a.querySelector('.emo');
    if (o.emo) { em.textContent = o.emo; em.style.top = Math.max(-6, top - 12) + '%'; em.classList.remove('pop'); void em.offsetWidth; em.classList.add('pop'); em.hidden = false; }
    else em.hidden = true;
  }
  function show() {
    clearTimeout(autoT);
    const s = steps[i];
    // 鏡頭與轉場
    const snap = !!(s.fade || s.card || s.snap);
    if (snap) { stage.classList.add('snap'); world.classList.add('snap'); }
    if (s.bg || s.season != null) setBg(s.bg || curBg.split(':')[0], s.season ?? curSeason, snap);
    if (s.cam) { const c = s.cam === 'reset' ? { z: 1 } : s.cam; world.style.transformOrigin = `${c.x ?? 50}% ${c.y ?? 70}%`; world.style.transform = c.z && c.z !== 1 ? `scale(${c.z})` : ''; }
    world.classList.remove('shake'); if (s.shake) { void world.offsetWidth; world.classList.add('shake'); }
    if (s.card) { veil.className = 'st-veil black on card'; veil.textContent = nameText(s.card); }
    else if (s.fade) { veil.textContent = ''; veil.className = `st-veil ${s.fade} on`; void veil.offsetWidth; setTimeout(() => { veil.className = `st-veil ${s.fade}`; }, 60); }
    else if (veil.classList.contains('on')) veil.className = 'st-veil';

    for (const [id, o] of Object.entries(s.cast || {})) {
      const prev = cast[id] || { x: 50, y: 0, s: 1, expr: 'idle', pose: 'idle' };
      const next = Object.assign({}, prev, o);
      if (!o.pose && o.expr && prev.pose && !('pose' in o)) next.pose = prev.pose;
      if (!('emo' in o)) delete next.emo;
      let a = stage.querySelector(`[data-id="${id}"]`), fresh = false;
      if (!a) {
        a = document.createElement('div'); a.className = 'actor' + (id[0] === '_' ? ' obj' : ''); a.dataset.id = id;
        a.innerHTML = '<div class="an"><div class="decor back"></div><div class="bob"><div class="inner"></div></div><div class="decor front"></div><span class="emo" hidden></span></div>';
        a.style.left = next.x + '%';
        stage.appendChild(a); fresh = true;
      }
      const dx = next.x - (fresh ? next.x : prev.x), dy = (next.y || 0) - (fresh ? (next.y || 0) : (prev.y || 0));
      const dist = Math.hypot(dx, dy);
      const dur = snap || fresh ? 0 : (o.dur || Math.min(2400, Math.max(600, dist * 28)));
      a.style.setProperty('--dur', dur + 'ms');
      a.style.left = next.x + '%';
      a.style.setProperty('--y', (next.y || 0) + '%');
      a.style.zIndex = next.z ?? Math.round(200 - (next.y || 0));
      const small = id[0] === '_' ? (OBJ_W[id.slice(1).replace(/\d+$/, '')] || 9) / 34 : (id === 'kuri' && ctx.kuriStage === 'baby') || id === 'baby' ? 0.75 : (id === 'boss' || id === 'yama') ? 1.1 : 1;
      a.style.setProperty('--k', small * (next.s || 1));
      a.classList.toggle('gone', !!next.hide);
      stopWalk(id);
      const moving = dur > 0 && Math.abs(dx) > 2 && id[0] !== '_';
      const face = moving && !next.back ? dx < 0 : next.flip;
      a.classList.toggle('moving', moving && !(id === 'hmz' && dy > 2));
      if (moving && canWalk(id) && Math.abs(dy) < 3 && !LYING.includes(next.expr)) {
        let f = 0; const w = walkers[id] = {};
        const frame = () => { f ^= 1; paint(a, id, Object.assign({}, next, { expr: 'walk' + (f + 1), pose: 'idle' }), face); };
        frame(); w.iv = setInterval(frame, id === 'yama' ? 340 : 220);
      } else paint(a, id, next, face);
      if (moving) {
        const w = walkers[id] || (walkers[id] = {});
        w.to = setTimeout(() => { if (walkers[id]) clearInterval(walkers[id].iv); delete walkers[id]; a.classList.remove('moving'); paint(a, id, cast[id], cast[id].flip); }, dur);
      }
      decor(a, id, next);
      const an = a.querySelector('.an');
      an.classList.remove('hop', 'shake', 'tremble', 'spin', 'bigjump', 'bounce', 'nod', 'bow', 'sway', 'climbing', 'roll', 'float', 'shiver', 'dance');
      if (o.anim) { void an.offsetWidth; an.classList.add(o.anim); }
      delete next.anim;
      cast[id] = next;
    }
    // 沒在這一步出現的角色，表情符號收起來
    for (const id of Object.keys(cast)) if (!(s.cast || {})[id] && cast[id].emo) { delete cast[id].emo; const em = stage.querySelector(`[data-id="${id}"] .emo`); if (em) em.hidden = true; }
    if (snap) requestAnimationFrame(() => requestAnimationFrame(() => { stage.classList.remove('snap'); world.classList.remove('snap'); }));

    const hasText = !!(s.say || s.narr);
    box.hidden = !hasText || !!s.card;
    if (s.say) {
      const who = s.say[0];
      nameEl.textContent = who === 'hmz' ? petName() : ((CHARS[who] || {}).name || '');
      nameEl.hidden = false;
      typeText(s.say[1]);
      if (s.voice && window.Voice) { Voice.stop(); Voice.say(nameText(s.say[1]), true); }
      box.classList.remove('narr');
    } else {
      nameEl.hidden = true;
      typeText(s.narr || '');
      box.classList.add('narr');
    }
    if (s.fx) fx(s.fx); else if (s.fx === null) el.querySelector('.st-fx').innerHTML = '';
    if (s.hold) startHoldStep();
    if (s.sfx) Audio2.sfx(s.sfx);
    if (s.say && !s.voice) setTimeout(() => Audio2.talk(s.say[0]), s.sfx ? 250 : 0); else if (hasText && !s.sfx) Audio2.sfx('tick');
    const wait = s.auto || (s.card ? 2200 : !hasText && !s.hold ? 1400 : 0);
    if (wait) autoT = setTimeout(() => { if (steps[i] === s) advance(); }, wait);
  }
  let typing = null;
  function typeText(t) {
    clearInterval(typing);
    t = nameText(t);
    textEl.textContent = '';
    let n = 0; busy = true;
    typing = setInterval(() => { n++; textEl.textContent = t.slice(0, n); if (n >= t.length) { clearInterval(typing); busy = false; } }, 35);
    textEl.dataset.full = t;
  }
  let holdT = 0, holdStart = 0, holdRAF = 0, holdDoneAt = 0;
  function startHoldStep() {
    const bar = el.querySelector('.st-hold'); bar.hidden = false; bar.firstElementChild.style.width = '0%';
    holdStart = 0;
    clearTimeout(holdT); holdT = setTimeout(() => finishHold(false), 8000);
  }
  function holdDown() {
    if (!steps[i] || !steps[i].hold || holdStart) return;
    holdStart = Date.now();
    const bar = el.querySelector('.st-hold i');
    const step = () => {
      if (!holdStart) return;
      const p = Math.min(1, (Date.now() - holdStart) / 1500);
      bar.style.width = p * 100 + '%';
      if (p >= 1) return finishHold(true);
      holdRAF = requestAnimationFrame(step);
    };
    step();
  }
  function holdUp() { if (holdStart) { holdStart = 0; cancelAnimationFrame(holdRAF); el.querySelector('.st-hold i').style.width = '0%'; } }
  function finishHold(ok) {
    const s = steps[i]; if (!s || !s.hold) return;
    clearTimeout(holdT); holdStart = 0; cancelAnimationFrame(holdRAF); holdDoneAt = Date.now();
    el.querySelector('.st-hold').hidden = true;
    if (ok) { Audio2.sfx('sparkle'); fx('hearts', true); }
    const more = s.then(ok);
    steps = steps.slice(0, i + 1).concat(more, steps.slice(i + 1));
    i++; show();
  }
  function advance() {
    i++;
    if (i >= steps.length) return close();
    show();
  }
  function next() {
    if (!done) return;
    if (steps[i] && steps[i].hold) return;
    if (Date.now() - holdDoneAt < 600) return;
    if (busy) { clearInterval(typing); textEl.textContent = textEl.dataset.full; busy = false; return; }
    advance();
  }
  function close() {
    clearInterval(typing); clearTimeout(holdT); clearTimeout(autoT); holdStart = 0;
    Object.keys(walkers).forEach(stopWalk);
    if (el.querySelector('.st-hold')) el.querySelector('.st-hold').hidden = true;
    el.classList.remove('show'); el.hidden = true;
    el.querySelector('.st-fx').innerHTML = '';
    box.hidden = false;
    Audio2.reset(); Audio2.rain(false, 'story');
    const d = done; done = null; d && d();
  }
  function fx(kind, add) {
    let f = el.querySelector('.st-fx');
    if (add) { const d = document.createElement('div'); d.className = 'st-fx-add'; f.appendChild(d); f = d; setTimeout(() => d.remove(), 6000); }
    f.innerHTML = '';
    if (!add && kind !== 'rain' && kind !== 'thunder' && kind !== 'flash') Audio2.rain(false, 'story');
    if (kind === 'flash') { f.innerHTML = '<div class="flash"></div>'; return; }
    if (kind === 'thunder') { f.innerHTML = '<div class="flash"></div>' + rainHTML(); Audio2.sfx('thunder'); Audio2.rain(true, 'story'); return; }
    if (kind === 'fireworks') {
      let h = '<div class="flash" style="opacity:.25"></div>';
      const cols = ['#ff6f9a', '#ffd34d', '#7fd3ff', '#9be27a', '#c79bff'];
      for (let k = 0; k < 7; k++) h += `<b class="fw" style="left:${10 + Math.random() * 80}%;top:${8 + Math.random() * 35}%;--c:${cols[k % 5]};animation-delay:${k * 0.35}s"></b>`;
      f.innerHTML = h; Audio2.sfx('fireworks'); setTimeout(() => Audio2.sfx('fireworks'), 900); return;
    }
    if (kind === 'sparkle') {
      let h = '';
      for (let k = 0; k < 18; k++) h += `<b class="spk" style="left:${Math.random() * 100}%;top:${10 + Math.random() * 60}%;animation-delay:${Math.random() * 2}s"></b>`;
      f.innerHTML = h; return;
    }
    if (kind === 'sunset') { f.innerHTML = '<div class="tint sunset"></div>'; return; }
    if (kind === 'dusk') { f.innerHTML = '<div class="tint dusk"></div>'; return; }
    if (kind === 'rain') { f.innerHTML = rainHTML(); Audio2.rain(true, 'story'); return; }
    const n = kind === 'confetti' ? 40 : 24;
    let h = '';
    for (let k = 0; k < n; k++) {
      const left = Math.random() * 100, delay = Math.random() * 3, dur = 3 + Math.random() * 3;
      let inner = '';
      if (kind === 'hearts') inner = `<svg viewBox="0 0 20 20">${heartSVG(10, 10, 7)}</svg>`;
      else if (kind === 'petals') inner = `<svg viewBox="0 0 20 20"><ellipse cx="10" cy="10" rx="6" ry="4" fill="#ffc2d4"/></svg>`;
      else if (kind === 'leaves') inner = `<svg viewBox="0 0 20 20"><ellipse cx="10" cy="10" rx="7" ry="4" fill="${k % 2 ? '#e8743b' : '#f2a93b'}"/></svg>`;
      else if (kind === 'snow') inner = `<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="4" fill="#fff"/></svg>`;
      else if (kind === 'confetti') inner = `<svg viewBox="0 0 20 20"><rect x="5" y="5" width="9" height="6" fill="${['#ff8fb1', '#ffd34d', '#7fd3ff', '#9be27a'][k % 4]}"/></svg>`;
      h += `<i class="${kind === 'hearts' ? 'up' : 'fall'}" style="left:${left}%;animation-delay:${delay}s;animation-duration:${dur}s">${inner}</i>`;
    }
    f.innerHTML = h;
  }
  function rainHTML() {
    let h = '<div class="tint storm"></div>';
    for (let k = 0; k < 40; k++) h += `<i class="fall fast" style="left:${Math.random() * 100}%;animation-delay:${Math.random() * 0.7}s;animation-duration:.7s"><svg viewBox="0 0 20 20"><line x1="10" y1="0" x2="8" y2="18" stroke="#9cc8ff" stroke-width="2"/></svg></i>`;
    return h;
  }
  // 圖檔載入完成後，把還在用暫代圖的角色換成正式圖
  function refresh() {
    if (!stage) return;
    for (const [id, o] of Object.entries(cast)) {
      if (walkers[id]) continue;
      const a = stage.querySelector(`[data-id="${id}"]`); if (!a) continue;
      paint(a, id, o, o.flip);
    }
  }
  return { open, next, close, holdDown, holdUp, refresh, get active() { return !!done; } };
})();
