import type { DictEntry } from '../types';

/**
 * 内置词典。
 *
 * 采用 `lemma|音标|词性|中文释义` 的行格式，用模板字符串承载，
 * 一方面作者写起来快，另一方面打包后体积极小。
 * 词典只收录「词形还原后的原形」，复数、-ing、-ed 等变形由 lemmatize 服务推导。
 * 词典没有收录的词不会阻止任何操作：句子照常拆分、保存，
 * 单词详情里会提示「词典暂未收录」，用户可以自行补充释义。
 */
const TABLE = `
# ── 代词 / 限定词 ──────────────────────────────────────────────
i|aɪ|pron.|我
me|miː|pron.|我（宾格）
my|maɪ|pron.|我的
mine|maɪn|pron.|我的（名词性）
myself|maɪˈself|pron.|我自己
you|juː|pron.|你；你们
your|jɔː(r)|pron.|你的
yours|jɔːz|pron.|你的（名词性）
yourself|jɔːˈself|pron.|你自己
he|hiː|pron.|他
him|hɪm|pron.|他（宾格）
his|hɪz|pron.|他的
she|ʃiː|pron.|她
her|hɜː(r)|pron.|她；她的
we|wiː|pron.|我们
us|ʌs|pron.|我们（宾格）
our|ˈaʊə(r)|pron.|我们的
they|ðeɪ|pron.|他们
them|ðem|pron.|他们（宾格）
their|ðeə(r)|pron.|他们的
it|ɪt|pron.|它
its|ɪts|pron.|它的
this|ðɪs|pron.|这个
that|ðæt|pron.|那个；那
these|ðiːz|pron.|这些
those|ðəʊz|pron.|那些
who|huː|pron.|谁
whom|huːm|pron.|谁（宾格）
whose|huːz|pron.|谁的
what|wɒt|pron.|什么
which|wɪtʃ|pron.|哪一个
where|weə(r)|adv.|哪里
when|wen|conj.|什么时候；当……时
why|waɪ|adv.|为什么
how|haʊ|adv.|怎么；多么
someone|ˈsʌmwʌn|pron.|某人
something|ˈsʌmθɪŋ|pron.|某事；某物
nothing|ˈnʌθɪŋ|pron.|没有什么
anything|ˈeniθɪŋ|pron.|任何事
everything|ˈevriθɪŋ|pron.|一切
everyone|ˈevriwʌn|pron.|每个人
anyone|ˈeniwʌn|pron.|任何人
every|ˈevri|det.|每个
each|iːtʃ|det.|每个
both|bəʊθ|det.|两者都
all|ɔːl|det.|全部
some|sʌm|det.|一些
any|ˈeni|det.|任何
no|nəʊ|det.|没有
another|əˈnʌðə(r)|det.|另一个
other|ˈʌðə(r)|adj.|其他的
one|wʌn|num.|一个
two|tuː|num.|两个
three|θriː|num.|三个
five|faɪv|num.|五个
fifty|ˈfɪfti|num.|五十
first|fɜːst|adj.|第一的
second|ˈsekənd|adj.|第二的
third|θɜːd|adj.|第三的
last|lɑːst|adj.|最后的；上一个
next|nekst|adj.|下一个
great|ɡreɪt|adj.|很棒的；大的
big|bɪɡ|adj.|大的
large|lɑːdʒ|adj.|大的
small|smɔːl|adj.|小的
little|ˈlɪtl|adj.|小的；一点
long|lɒŋ|adj.|长的
short|ʃɔːt|adj.|短的
new|njuː|adj.|新的
old|əʊld|adj.|旧的；年老的
same|seɪm|adj.|相同的
different|ˈdɪfrənt|adj.|不同的
good|ɡʊd|adj.|好的
bad|bæd|adj.|坏的
better|ˈbetə(r)|adj.|更好的
best|best|adj.|最好的
nice|naɪs|adj.|好的；友好的
happy|ˈhæpi|adj.|开心的
sad|sæd|adj.|难过的
cold|kəʊld|adj.|冷的
hot|hɒt|adj.|热的
warm|wɔːm|adj.|暖的
slow|sləʊ|adj.|慢的
fast|fɑːst|adj.|快的
easy|ˈiːzi|adj.|容易的
hard|hɑːd|adj.|难的；硬的
difficult|ˈdɪfɪkəlt|adj.|困难的
important|ɪmˈpɔːtnt|adj.|重要的
natural|ˈnætʃrəl|adj.|自然的
correct|kəˈrekt|adj.|正确的
right|raɪt|adj.|对的；右边的
wrong|rɒŋ|adj.|错的
free|friː|adj.|有空的；免费的
busy|ˈbɪzi|adj.|忙的
ready|ˈredi|adj.|准备好的
sure|ʃʊə(r)|adj.|确定的
far|fɑː(r)|adj.|远的
spicy|ˈspaɪsi|adj.|辣的
heavy|ˈhevi|adj.|重的
late|leɪt|adj.|晚的；迟到的
early|ˈɜːli|adj.|早的
popular|ˈpɒpjələ(r)|adj.|受欢迎的
extra|ˈekstrə|adj.|额外的
separate|ˈseprət|adj.|分开的
available|əˈveɪləbl|adj.|可用的；有空的
personal|ˈpɜːsənl|adj.|私人的
online|ˌɒnˈlaɪn|adj.|线上的
typical|ˈtɪpɪkl|adj.|典型的
quick|kwɪk|adj.|快的
high|haɪ|adj.|高的
flat|flæt|adj.|平的
silent|ˈsaɪlənt|adj.|安静的
dead|ded|adj.|没电的；死的
sore|sɔː(r)|adj.|疼痛的
sick|sɪk|adj.|生病的
tired|ˈtaɪəd|adj.|累的
nervous|ˈnɜːvəs|adj.|紧张的
proud|praʊd|adj.|骄傲的
interesting|ˈɪntrəstɪŋ|adj.|有趣的
funny|ˈfʌni|adj.|好笑的
boring|ˈbɔːrɪŋ|adj.|无聊的
careful|ˈkeəfl|adj.|仔细的
clear|klɪə(r)|adj.|清楚的
mute|mjuːt|adj.|静音的
muted|ˈmjuːtɪd|adj.|被静音的
locked|ˈlɒkt|adj.|锁住的
allergic|əˈlɜːdʒɪk|adj.|过敏的
online-only|ˌɒnˈlaɪn|adj.|仅线上的
`;

// 上面只是「限定词 / 形容词」区块，正式的完整词表见下方 ENTRIES。
const ENTRIES = `
# ── 动词 ──────────────────────────────────────────────────────
be|biː|v.|是；存在
am|æm|v.|是（be 的第一人称单数）
is|ɪz|v.|是（be 的第三人称单数）
are|ɑː(r)|v.|是（be 的复数）
was|wɒz|v.|是（be 的过去式）
were|wɜː(r)|v.|是（be 的过去式复数）
been|biːn|v.|是（be 的过去分词）
have|hæv|v.|有；吃；喝
has|hæz|v.|有（have 的第三人称单数）
had|hæd|v.|有（have 的过去式）
do|duː|v.|做；助动词
does|dʌz|v.|做（do 的第三人称单数）
did|dɪd|v.|做（do 的过去式）
done|dʌn|v.|做完（do 的过去分词）
say|seɪ|v.|说
said|sed|v.|说（say 的过去式）
tell|tel|v.|告诉
told|təʊld|v.|告诉（tell 的过去式）
speak|spiːk|v.|说话
spoke|spəʊk|v.|说（speak 的过去式）
talk|tɔːk|v.|谈话
ask|ɑːsk|v.|问；请求
answer|ˈɑːnsə(r)|v.|回答
explain|ɪkˈspleɪn|v.|解释
repeat|rɪˈpiːt|v.|重复
rephrase|ˌriːˈfreɪz|v.|换一种说法
read|riːd|v.|读
write|raɪt|v.|写
wrote|rəʊt|v.|写（write 的过去式）
listen|ˈlɪsn|v.|听
hear|hɪə(r)|v.|听见
heard|hɜːd|v.|听见（hear 的过去式）
see|siː|v.|看见
saw|sɔː|v.|看见（see 的过去式）
look|lʊk|v.|看；看起来
watch|wɒtʃ|v.|观看
show|ʃəʊ|v.|展示
share|ʃeə(r)|v.|分享
open|ˈəʊpən|v.|打开
close|kləʊz|v.|关闭；靠近
start|stɑːt|v.|开始
begin|bɪˈɡɪn|v.|开始
began|bɪˈɡæn|v.|开始（begin 的过去式）
stop|stɒp|v.|停止
finish|ˈfɪnɪʃ|v.|完成
end|end|v.|结束
continue|kənˈtɪnjuː|v.|继续
keep|kiːp|v.|保持；继续
kept|kept|v.|保持（keep 的过去式）
stay|steɪ|v.|停留；住
go|ɡəʊ|v.|去
went|went|v.|去（go 的过去式）
come|kʌm|v.|来
came|keɪm|v.|来（come 的过去式）
get|ɡet|v.|得到；变得；到达
got|ɡɒt|v.|得到（get 的过去式）
give|ɡɪv|v.|给
gave|ɡeɪv|v.|给（give 的过去式）
take|teɪk|v.|拿；花费；乘坐
took|tʊk|v.|拿（take 的过去式）
bring|brɪŋ|v.|带来
brought|brɔːt|v.|带来（bring 的过去式）
send|send|v.|发送
sent|sent|v.|发送（send 的过去式）
put|pʊt|v.|放
set|set|v.|设置；放置
let|let|v.|让
make|meɪk|v.|做；使得
made|meɪd|v.|做（make 的过去式）
create|kriˈeɪt|v.|创建
build|bɪld|v.|建立
use|juːz|v.|使用
try|traɪ|v.|尝试
need|niːd|v.|需要
want|wɒnt|v.|想要
like|laɪk|v.|喜欢；像
love|lʌv|v.|爱；很喜欢
prefer|prɪˈfɜː(r)|v.|更喜欢
hope|həʊp|v.|希望
wish|wɪʃ|v.|希望
think|θɪŋk|v.|想；认为
thought|θɔːt|v.|想（think 的过去式）
know|nəʊ|v.|知道
knew|njuː|v.|知道（know 的过去式）
understand|ˌʌndəˈstænd|v.|理解
understood|ˌʌndəˈstʊd|v.|理解（understand 的过去式）
mean|miːn|v.|意思是
meant|ment|v.|意思是（mean 的过去式）
remember|rɪˈmembə(r)|v.|记得
forget|fəˈɡet|v.|忘记
forgot|fəˈɡɒt|v.|忘记（forget 的过去式）
learn|lɜːn|v.|学习
study|ˈstʌdi|v.|学习
teach|tiːtʃ|v.|教
practise|ˈpræktɪs|v.|练习
practice|ˈpræktɪs|v.|练习
improve|ɪmˈpruːv|v.|提高
change|tʃeɪndʒ|v.|改变；换
try-out|traɪ|v.|试一试
help|help|v.|帮助
work|wɜːk|v.|工作；有效
call|kɔːl|v.|打电话；称呼
text|tekst|v.|发短信
message|ˈmesɪdʒ|v.|发消息
meet|miːt|v.|见面
met|met|v.|见面（meet 的过去式）
join|dʒɔɪn|v.|加入
follow|ˈfɒləʊ|v.|跟随；关注
hang|hæŋ|v.|挂；闲逛（hang out）
grab|ɡræb|v.|抓住；顺便来一杯
pay|peɪ|v.|支付
paid|peɪd|v.|支付（pay 的过去式）
buy|baɪ|v.|买
bought|bɔːt|v.|买（buy 的过去式）
sell|sel|v.|卖
order|ˈɔːdə(r)|v.|点单；订购
book|bʊk|v.|预订
cancel|ˈkænsl|v.|取消
confirm|kənˈfɜːm|v.|确认
reschedule|ˌriːˈʃedjuːl|v.|改期
push|pʊʃ|v.|推；推迟
move|muːv|v.|移动；搬家
return|rɪˈtɜːn|v.|返回；退还
weigh|weɪ|v.|称重
declare|dɪˈkleə(r)|v.|申报
recommend|ˌrekəˈmend|v.|推荐
serve|sɜːv|v.|服务；上菜
include|ɪnˈkluːd|v.|包含
cover|ˈkʌvə(r)|v.|覆盖；涵盖
allow|əˈlaʊ|v.|允许
add|æd|v.|添加
pick|pɪk|v.|挑选；接人
drop|drɒp|v.|放下；落下
fix|fɪks|v.|修理
record|rɪˈkɔːd|v.|录音；记录
switch|swɪtʃ|v.|切换
load|ləʊd|v.|加载
freeze|friːz|v.|卡住；冻结
froze|frəʊz|v.|卡住（freeze 的过去式）
miss|mɪs|v.|错过；漏掉
catch|kætʃ|v.|抓住；听清
caught|kɔːt|v.|抓住（catch 的过去式）
lose|luːz|v.|丢失
lost|lɒst|v.|丢失（lose 的过去式）
find|faɪnd|v.|找到
found|faʊnd|v.|找到（find 的过去式）
leave|liːv|v.|离开；留下
left|left|v.|离开（leave 的过去式）
arrive|əˈraɪv|v.|到达
wait|weɪt|v.|等待
expect|ɪkˈspekt|v.|期待；预计
decide|dɪˈsaɪd|v.|决定
agree|əˈɡriː|v.|同意
disagree|ˌdɪsəˈɡriː|v.|不同意
depend|dɪˈpend|v.|取决于
mind|maɪnd|v.|介意
bother|ˈbɒðə(r)|v.|打扰
worry|ˈwʌri|v.|担心
feel|fiːl|v.|感觉
felt|felt|v.|感觉（feel 的过去式）
happen|ˈhæpn|v.|发生
run|rʌn|v.|跑；运行
ran|ræn|v.|跑（run 的过去式）
walk|wɔːk|v.|走
live|lɪv|v.|住；生活
eat|iːt|v.|吃
ate|et|v.|吃（eat 的过去式）
drink|drɪŋk|v.|喝
sit|sɪt|v.|坐
sat|sæt|v.|坐（sit 的过去式）
stand|stænd|v.|站
turn|tɜːn|v.|转；打开（设备）
play|pleɪ|v.|玩；播放
sleep|sliːp|v.|睡觉
slept|slept|v.|睡觉（sleep 的过去式）
win|wɪn|v.|赢
wear|weə(r)|v.|穿
cut|kʌt|v.|剪；切
reach|riːtʃ|v.|到达；联系上
pass|pɑːs|v.|通过；递
break|breɪk|v.|打破；休息
broke|brəʊk|v.|打破（break 的过去式）
report|rɪˈpɔːt|v.|报告
suggest|səˈdʒest|v.|建议
mention|ˈmenʃn|v.|提到
realize|ˈriːəlaɪz|v.|意识到
consider|kənˈsɪdə(r)|v.|考虑
offer|ˈɒfə(r)|v.|提供
support|səˈpɔːt|v.|支持
develop|dɪˈveləp|v.|开发
carry|ˈkæri|v.|携带
hate|heɪt|v.|讨厌
`;

const CONTENT = `
# ── 功能词 / 介词 / 副词 ──────────────────────────────────────
a|ə|art.|一个（不定冠词）
an|ən|art.|一个（用于元音音素前）
the|ðə|art.|这；那（定冠词）
to|tuː|prep.|到；向；接动词原形
for|fɔː(r)|prep.|为了；给；持续
of|əv|prep.|……的
in|ɪn|prep.|在……里
on|ɒn|prep.|在……上；关于
at|æt|prep.|在（某处 / 某时）
by|baɪ|prep.|通过；在……旁；不迟于
from|frɒm|prep.|来自；从
with|wɪð|prep.|和……一起；用
about|əˈbaʊt|prep.|关于；大约
into|ˈɪntə|prep.|进入
than|ðæn|conj.|比
through|θruː|prep.|穿过；通过
under|ˈʌndə(r)|prep.|在……下面
while|waɪl|conj.|当……的时候
since|sɪns|prep.|自从
over|ˈəʊvə(r)|prep.|在……上方；超过
off|ɒf|adv.|离开；关掉
up|ʌp|adv.|向上；完全地
out|aʊt|adv.|出去；向外
back|bæk|adv.|回；向后
as|æz|conj.|作为；当……时
if|ɪf|conj.|如果
and|ænd|conj.|和
or|ɔː(r)|conj.|或者
but|bʌt|conj.|但是
so|səʊ|conj.|所以；这么
then|ðen|adv.|然后
not|nɒt|adv.|不
only|ˈəʊnli|adv.|仅仅
just|dʒʌst|adv.|刚刚；只是
really|ˈrɪəli|adv.|真的；非常
very|ˈveri|adv.|非常
too|tuː|adv.|也；太
still|stɪl|adv.|仍然
never|ˈnevə(r)|adv.|从不
most|məʊst|adv.|最
much|mʌtʃ|adv.|很多
many|ˈmeni|det.|很多
more|mɔː(r)|adv.|更多
now|naʊ|adv.|现在
again|əˈɡen|adv.|再次
almost|ˈɔːlməʊst|adv.|几乎
finally|ˈfaɪnəli|adv.|最后
soon|suːn|adv.|很快
once|wʌns|adv.|一次；曾经
often|ˈɒfn|adv.|经常
usually|ˈjuːʒuəli|adv.|通常
well|wel|adv.|好；顺利
rather|ˈrɑːðə(r)|adv.|宁愿；相当
less|les|adv.|更少
simply|ˈsɪmpli|adv.|简单地
downtown|ˌdaʊnˈtaʊn|adv.|在市中心
offline|ˌɒfˈlaɪn|adv.|线下；会后单独
able|ˈeɪbl|adj.|能够
based|beɪst|adj.|以……为基础的
relaxed|rɪˈlækst|adj.|轻松的
fair|feə(r)|adj.|公平的；有道理的
honest|ˈɒnɪst|adj.|诚实的
nearby|ˌnɪəˈbaɪ|adj.|附近的
unclear|ˌʌnˈklɪə(r)|adj.|不清楚的
loud|laʊd|adj.|大声的
past|pɑːst|adj.|过去的
own|əʊn|adj.|自己的
young|jʌŋ|adj.|年轻的
whole|həʊl|adj.|整个的

# ── 情态动词 ──────────────────────────────────────────────────
can|kæn|modal|能；可以
could|kʊd|modal|能（can 的过去式）；可以（更礼貌）
will|wɪl|modal|将要
would|wʊd|modal|会；愿意
should|ʃʊd|modal|应该
may|meɪ|modal|可以；可能
must|mʌst|modal|必须

# ── 缩写（口语里几乎必用，所以单独收录） ──────────────────────
i'm|aɪm|缩略|我是（= I am）
i've|aɪv|缩略|我已经（= I have）
i'll|aɪl|缩略|我会（= I will）
i'd|aɪd|缩略|我会 / 我想（= I would）
let's|lets|缩略|我们来……吧（= let us）
don't|dəʊnt|缩略|不（= do not）
doesn't|ˈdʌznt|缩略|不（= does not）
didn't|ˈdɪdnt|缩略|没有（= did not）
isn't|ˈɪznt|缩略|不是（= is not）
aren't|ɑːnt|缩略|不是（= are not）
can't|kɑːnt|缩略|不能（= cannot）
won't|wəʊnt|缩略|不会（= will not）
we're|wɪə(r)|缩略|我们是（= we are）
we'll|wiːl|缩略|我们会（= we will）
we'd|wiːd|缩略|我们会 / 我们想（= we would）
you're|jɔː(r)|缩略|你是（= you are）
you'll|juːl|缩略|你会（= you will）
they're|ðeə(r)|缩略|他们是（= they are）
there's|ðeəz|缩略|有（= there is）
here's|hɪəz|缩略|这是（= here is）
what's|wɒts|缩略|是什么（= what is）
that's|ðæts|缩略|那是（= that is）
it's|ɪts|缩略|它是（= it is）

# ── 时间 ──────────────────────────────────────────────────────
time|taɪm|n.|时间；次数
moment|ˈməʊmənt|n.|片刻
minute|ˈmɪnɪt|n.|分钟
hour|ˈaʊə(r)|n.|小时
day|deɪ|n.|天；白天
night|naɪt|n.|夜晚
morning|ˈmɔːnɪŋ|n.|早上
today|təˈdeɪ|adv.|今天
tonight|təˈnaɪt|adv.|今晚
tomorrow|təˈmɒrəʊ|adv.|明天
yesterday|ˈjestədeɪ|adv.|昨天
week|wiːk|n.|星期；周
weekend|ˌwiːkˈend|n.|周末
month|mʌnθ|n.|月
year|jɪə(r)|n.|年
seven|ˈsevn|num.|七
monday|ˈmʌndeɪ|n.|星期一
thursday|ˈθɜːzdeɪ|n.|星期四
friday|ˈfraɪdeɪ|n.|星期五
saturday|ˈsætədeɪ|n.|星期六

# ── 课堂 / 教学 ───────────────────────────────────────────────
lesson|ˈlesn|n.|课；一节课
class|klɑːs|n.|课；班级
homework|ˈhəʊmwɜːk|n.|作业
dialogue|ˈdaɪəlɒɡ|n.|对话
word|wɜːd|n.|单词；话
sentence|ˈsentəns|n.|句子
question|ˈkwestʃən|n.|问题
example|ɪɡˈzɑːmpl|n.|例子
pronunciation|prəˌnʌnsiˈeɪʃn|n.|发音
tone|təʊn|n.|声调；语气
character|ˈkærəktə(r)|n.|汉字；角色
verb|vɜːb|n.|动词
tense|tens|n.|时态
mistake|mɪˈsteɪk|n.|错误
greeting|ˈɡriːtɪŋ|n.|问候
note|nəʊt|n.|笔记
board|bɔːd|n.|白板；黑板
picture|ˈpɪktʃə(r)|n.|图片
tree|triː|n.|树
paper|ˈpeɪpə(r)|n.|纸
pen|pen|n.|笔
material|məˈtɪəriəl|n.|材料；课件
slide|slaɪd|n.|幻灯片
phrase|freɪz|n.|短语
adult|ˈædʌlt|n.|成年人
cook|kʊk|v.|做饭
hike|haɪk|v.|徒步

# ── 设备 / 线上课堂 ───────────────────────────────────────────
screen|skriːn|n.|屏幕
microphone|ˈmaɪkrəfəʊn|n.|麦克风
camera|ˈkæmərə|n.|摄像头；相机
video|ˈvɪdiəʊ|n.|视频
audio|ˈɔːdiəʊ|n.|音频
file|faɪl|n.|文件
chat|tʃæt|n.|聊天框
message|ˈmesɪdʒ|n.|消息
internet|ˈɪntənet|n.|网络
connection|kəˈnekʃn|n.|连接；信号
phone|fəʊn|n.|手机
email|ˈiːmeɪl|n.|电子邮件
document|ˈdɒkjumənt|n.|文件；文档
zone|zəʊn|n.|地带（time zone 时区）
disconnect|ˌdɪskəˈnekt|v.|断开连接
delay|dɪˈleɪ|v.|延误

# ── 工作 ──────────────────────────────────────────────────────
project|ˈprɒdʒekt|n.|项目
deadline|ˈdedlaɪn|n.|截止日期
meeting|ˈmiːtɪŋ|n.|会议
schedule|ˈʃedjuːl|n.|日程
update|ˈʌpdeɪt|n.|进展更新
reminder|rɪˈmaɪndə(r)|n.|提醒
feedback|ˈfiːdbæk|n.|反馈
progress|ˈprəʊɡres|n.|进步
role|rəʊl|n.|岗位；角色
strength|streŋθ|n.|优势
patience|ˈpeɪʃns|n.|耐心
education|ˌedʒuˈkeɪʃn|n.|教育
payment|ˈpeɪmənt|n.|支付
system|ˈsɪstəm|n.|系统
approach|əˈprəʊtʃ|n.|方法
issue|ˈɪʃuː|n.|问题
side|saɪd|n.|一边；方面
situation|ˌsɪtʃuˈeɪʃn|n.|情况
idea|aɪˈdɪə|n.|主意
plan|plæn|n.|计划
goal|ɡəʊl|n.|目标
pace|peɪs|n.|节奏
job|dʒɒb|n.|工作
office|ˈɒfɪs|n.|办公室
version|ˈvɜːʃn|n.|版本
number|ˈnʌmbə(r)|n.|号码；数字
detail|ˈdiːteɪl|n.|细节
fee|fiː|n.|费用
sum|sʌm|n.|总结
focus|ˈfəʊkəs|v.|专注
receive|rɪˈsiːv|v.|收到

# ── 生活 ──────────────────────────────────────────────────────
weather|ˈweðə(r)|n.|天气
movie|ˈmuːvi|n.|电影
holiday|ˈhɒlədeɪ|n.|假期
fun|fʌn|n.|乐趣
person|ˈpɜːsn|n.|人
friend|frend|n.|朋友
family|ˈfæməli|n.|家人
life|laɪf|n.|生活
trip|trɪp|n.|旅行
vacation|vəˈkeɪʃn|n.|假期；休假
country|ˈkʌntri|n.|国家
thing|θɪŋ|n.|东西；事情
part|pɑːt|n.|部分
name|neɪm|n.|名字
story|ˈstɔːri|n.|故事
point|pɔɪnt|n.|观点
sense|sens|n.|感觉；意义
restaurant|ˈrestrɒnt|n.|餐厅
menu|ˈmenjuː|n.|菜单
table|ˈteɪbl|n.|桌子
bill|bɪl|n.|账单
dish|dɪʃ|n.|一道菜
chicken|ˈtʃɪkɪn|n.|鸡肉
coffee|ˈkɒfi|n.|咖啡
latte|ˈlɑːteɪ|n.|拿铁
tea|tiː|n.|茶
milk|mɪlk|n.|牛奶
oat|əʊt|n.|燕麦
sugar|ˈʃʊɡə(r)|n.|糖
shot|ʃɒt|n.|一份浓缩咖啡
drink|drɪŋk|n.|饮品
decaf|ˈdiːkæf|n.|无咖啡因咖啡
breakfast|ˈbrekfəst|n.|早餐
card|kɑːd|n.|卡；卡片
cash|kæʃ|n.|现金
receipt|rɪˈsiːt|n.|小票
price|praɪs|n.|价格
size|saɪz|n.|尺码
color|ˈkʌlə(r)|n.|颜色
sale|seɪl|n.|打折；销售
stock|stɒk|n.|库存
membership|ˈmembəʃɪp|n.|会员资格
checkout|ˈtʃekaut|n.|收银台；退房
counter|ˈkaʊntə(r)|n.|柜台
reservation|ˌrezəˈveɪʃn|n.|预订
cancellation|ˌkænsəˈleɪʃn|n.|取消
confirmation|ˌkɒnfəˈmeɪʃn|n.|确认
deposit|dɪˈpɒzɪt|n.|押金
hotel|həʊˈtel|n.|酒店
room|ruːm|n.|房间
apartment|əˈpɑːtmənt|n.|公寓
key|kiː|n.|钥匙
sink|sɪŋk|n.|水槽
water|ˈwɔːtə(r)|n.|水
conditioner|kənˈdɪʃənə(r)|n.|空调（air conditioner）
air|eə(r)|n.|空气
appointment|əˈpɔɪntmənt|n.|预约
throat|θrəʊt|n.|喉咙
headache|ˈhedeɪk|n.|头痛
fever|ˈfiːvə(r)|n.|发烧
prescription|prɪˈskrɪpʃn|n.|处方
pharmacy|ˈfɑːməsi|n.|药店
police|pəˈliːs|n.|警察
passport|ˈpɑːspɔːt|n.|护照
wallet|ˈwɒlɪt|n.|钱包
hospital|ˈhɒspɪtl|n.|医院
emergency|iˈmɜːdʒənsi|n.|紧急情况
security|sɪˈkjʊərəti|n.|安检
flight|flaɪt|n.|航班
seat|siːt|n.|座位
gate|ɡeɪt|n.|登机口
airport|ˈeəpɔːt|n.|机场
bag|bæɡ|n.|包；行李
ticket|ˈtɪkɪt|n.|票
station|ˈsteɪʃn|n.|车站
bus|bʌs|n.|公交车
line|laɪn|n.|线路
train|treɪn|n.|火车
taxi|ˈtæksi|n.|出租车
corner|ˈkɔːnə(r)|n.|拐角
address|əˈdres|n.|地址
steal|stiːl|v.|偷（stolen 为过去分词）
leak|liːk|v.|漏水
hurt|hɜːt|v.|疼；受伤
visit|ˈvɪzɪt|v.|拜访
enjoy|ɪnˈdʒɔɪ|v.|享受
fit|fɪt|v.|合身
seem|siːm|v.|似乎
struggle|ˈstrʌɡl|v.|吃力；挣扎
check|tʃek|v.|检查
care|keə(r)|v.|在意（take care 保重）
touch|tʌtʃ|v.|联系（keep in touch）
sound|saʊnd|v.|听起来
distract|dɪˈstrækt|v.|使分心
thank|θæŋk|v.|感谢
excuse|ɪkˈskjuːz|v.|原谅（Excuse me 打扰一下）

# ── 问候 / 礼貌 ───────────────────────────────────────────────
hello|həˈləʊ|int.|你好
hi|haɪ|int.|嗨
welcome|ˈwelkəm|int.|欢迎
sorry|ˈsɒri|adj.|抱歉的
please|pliːz|adv.|请
okay|ˌəʊˈkeɪ|adj.|好的
thanks|θæŋks|n.|谢谢

# ── 专有名词 ──────────────────────────────────────────────────
chinese|ˌtʃaɪˈniːz|n.|中文；中国人
english|ˈɪŋɡlɪʃ|n.|英语
china|ˈtʃaɪnə|n.|中国
canada|ˈkænədə|n.|加拿大
japan|dʒəˈpæn|n.|日本
chengdu|ˌtʃeŋˈduː|n.|成都
lin|lɪn|n.|林（人名）
chen|tʃen|n.|陈（姓氏）
whatsapp|ˈwɒtsæp|n.|WhatsApp（通讯软件）
penicillin|ˌpenɪˈsɪlɪn|n.|青霉素
here|hɪə(r)|adv.|这里
there|ðeə(r)|adv.|那里；存在
ago|əˈɡəʊ|adv.|以前
after|ˈɑːftə(r)|prep.|在……之后
before|bɪˈfɔː(r)|prep.|在……之前
bit|bɪt|n.|一点（a bit 有点儿）
lot|lɒt|n.|许多（a lot 很多）
problem|ˈprɒbləm|n.|问题
window|ˈwɪndəʊ|n.|窗户
near|nɪə(r)|adj.|近的
conversation|ˌkɒnvəˈseɪʃn|n.|对话；交谈
connect|kəˈnekt|v.|连接
food|fuːd|n.|食物
home|həʊm|n.|家
medium|ˈmiːdiəm|adj.|中等的
patient|ˈpeɪʃnt|adj.|有耐心的
place|pleɪs|n.|地方
review|rɪˈvjuː|v.|复习
sometime|ˈsʌmtaɪm|adv.|某个时候

# ── 线上课堂高频词（教师模块扩到 240 条时补充）──────────────────
student|ˈstjuːdnt|n.|学生
voice|vɔɪs|n.|声音；嗓音
type|taɪp|v.|打字；n. 类型
beginner|bɪˈɡɪnə(r)|n.|初学者；新手
intermediate|ˌɪntəˈmiːdiət|adj.|中级的；中等水平的
classroom|ˈklɑːsruːm|n.|教室；课堂
textbook|ˈtekstbʊk|n.|教材；课本
worksheet|ˈwɜːkʃiːt|n.|练习纸；学习单
instruction|ɪnˈstrʌkʃn|n.|说明；指示
exercise|ˈeksəsaɪz|n.|练习；v. 锻炼
pattern|ˈpætn|n.|句式；模式
difference|ˈdɪfrəns|n.|区别；差异
topic|ˈtɒpɪk|n.|话题；主题
step|step|n.|步骤；脚步
permission|pəˈmɪʃn|n.|允许；许可
notice|ˈnəʊtɪs|n.|通知；v. 注意到
link|lɪŋk|n.|链接；v. 连接
list|lɪst|n.|清单；列表
app|æp|n.|应用程序（application 的口语缩写）
attach|əˈtætʃ|v.|附上；添加（附件）
select|sɪˈlekt|v.|选择；选中
prepare|prɪˈpeə(r)|v.|准备
adjust|əˈdʒʌst|v.|调整；调节
save|seɪv|v.|保存；留到（save the rest 留到下次）
spend|spend|v.|度过；花费
choose|tʃuːz|v.|选择
travel|ˈtrævl|n.|旅行
rest|rest|n.|剩下的部分；休息
luck|lʌk|n.|运气
exam|ɪɡˈzæm|n.|考试
volume|ˈvɒljuːm|n.|音量；体积
headphone|ˈhedfəʊn|n.|耳机
radical|ˈrædɪkl|n.|（汉字的）偏旁部首
mouth|maʊθ|n.|嘴；口型
door|dɔː(r)|n.|门
city|ˈsɪti|n.|城市
evening|ˈiːvnɪŋ|n.|晚上
wednesday|ˈwenzdeɪ|n.|星期三
thirty|ˈθɜːti|num.|三十
fourth|fɔːθ|num.|第四
full|fʊl|adj.|满的；完整的
low|ləʊ|adj.|低的；声音低的
main|meɪn|adj.|主要的
real|rɪəl|adj.|真实的
daily|ˈdeɪli|adj.|日常的；每天的
favorite|ˈfeɪvərɪt|adj.|最喜欢的
beautiful|ˈbjuːtɪfl|adj.|美丽的
confusing|kənˈfjuːzɪŋ|adj.|令人困惑的
previous|ˈpriːviəs|adj.|之前的；上一次的
enough|ɪˈnʌf|adj.|足够的
exactly|ɪɡˈzæktli|adv.|完全；正是
anytime|ˈenitaɪm|adv.|任何时候
instead|ɪnˈsted|adv.|代替；反而
together|təˈɡeðə(r)|adv.|一起
along|əˈlɒŋ|adv.|一起；向前（follow along 跟着看）
down|daʊn|adv.|向下；降低
yet|jet|adv.|还；已经
easily|ˈiːzəli|adv.|容易地；轻松地
gently|ˈdʒentli|adv.|温和地；轻轻地
sharply|ˈʃɑːpli|adv.|急剧地；陡然
smoothly|ˈsmuːðli|adv.|顺利地；流畅地
between|bɪˈtwiːn|prep.|在……之间
without|wɪˈðaʊt|prep.|没有；不带
rain|reɪn|v.|下雨；n. 雨
echo|ˈekəʊ|v.|有回音；n. 回声
bye|baɪ|int.|再见
you'd|juːd|contr.|你会；你愿意（you would 的缩写）
# ── 试课 / 闲聊补充（2026-12） ──────────────────────────────
trial|ˈtraɪəl|n.|试课；试验（trial lesson 试课）
afraid|əˈfreɪd|adj.|害怕的；担心的（be afraid of 害怕）
always|ˈɔːlweɪz|adv.|总是；一直
because|bɪˈkɒz|conj.|因为
boyfriend|ˈbɔɪfrend|n.|男朋友
business|ˈbɪznəs|n.|生意；商业
completely|kəmˈpliːtli|adv.|完全地
cost|kɒst|v.|花费；n. 费用
engineer|ˌendʒɪˈnɪə(r)|n.|工程师
hsk|ˌeɪtʃ es ˈkeɪ|n.|汉语水平考试
hurry|ˈhʌri|v.|着急；n. 匆忙（in a hurry 赶时间）
lunch|ˈlʌntʃ|n.|午餐（lunch break 午休）
normal|ˈnɔːml|adj.|正常的
nurse|nɜːs|n.|护士
perfect|ˈpɜːfɪkt|adj.|完美的
perfectly|ˈpɜːfɪktli|adv.|完全地；完美地
regular|ˈreɡjələ(r)|adj.|正式的；定期的（regular lesson 正式课）
software|ˈsɒftweə(r)|n.|软件
ten|ten|num.|十
tiring|ˈtaɪərɪŋ|adj.|累人的
useful|ˈjuːsfl|adj.|有用的
way|weɪ|n.|方式；方法（another way 换个说法）
`;
void CONTENT;

function parse(lines: string[]): Record<string, DictEntry> {
  const dict: Record<string, DictEntry> = {};
  for (const line of lines) {
    const raw = line.trim();
    if (!raw || raw.startsWith('#')) continue;
    const parts = raw.split('|');
    const lemma = parts[0]?.trim().toLowerCase();
    if (!lemma) continue;
    dict[lemma] = {
      ipa: parts[1]?.trim() || undefined,
      pos: parts[2]?.trim() || undefined,
      zh: parts[3]?.trim() || '',
    };
  }
  return dict;
}

export const DICTIONARY: Record<string, DictEntry> = {
  ...parse(TABLE.split('\n')),
  ...parse(ENTRIES.split('\n')),
  ...parse(CONTENT.split('\n')),
};

export const KNOWN_LEMMAS = new Set(Object.keys(DICTIONARY));
