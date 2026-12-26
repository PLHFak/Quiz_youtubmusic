// Catalogue de secours, utilisé si l'IA ne répond pas.
// titre|artiste|année|style|difficulté (1-5)|autres écritures du titre|autres écritures de l'artiste
const RAW = `
La Bohème|Charles Aznavour|1965|fr|1
Les Copains d'abord|Georges Brassens|1964|fr|2
Amsterdam|Jacques Brel|1964|fr|2
Et moi, et moi, et moi|Jacques Dutronc|1966|fr|3
Comme d'habitude|Claude François|1967|fr|1
Tous les garçons et les filles|Françoise Hardy|1962|fr|2
Poupée de cire, poupée de son|France Gall|1965|fr|3
Que je t'aime|Johnny Hallyday|1969|fr|1
Hey Jude|The Beatles|1968|pop|1
Satisfaction|The Rolling Stones|1965|rock|1
Light My Fire|The Doors|1967|rock|3
Whole Lotta Love|Led Zeppelin|1969|rock|3
Respect|Aretha Franklin|1967|soul|1
Stand by Me|Ben E. King|1961|soul|2
My Girl|The Temptations|1964|soul|2
California Dreamin'|The Mamas & The Papas|1965|pop|2
God Only Knows|The Beach Boys|1966|pop|4
Je suis malade|Serge Lama|1973|fr|2
L'Été indien|Joe Dassin|1975|fr|1
Il venait d'avoir 18 ans|Dalida|1973|fr|2
Alexandrie Alexandra|Claude François|1977|fr|1
Allô maman bobo|Alain Souchon|1977|fr|3
La Ballade des gens heureux|Gérard Lenorman|1975|fr|1
Ça plane pour moi|Plastic Bertrand|1977|fr|1
Dancing Queen|ABBA|1976|pop|1
Your Song|Elton John|1970|pop|2
Bohemian Rhapsody|Queen|1975|rock|1
Hotel California|Eagles|1976|rock|1
Smoke on the Water|Deep Purple|1972|rock|2
Dreams|Fleetwood Mac|1977|rock|3
Marquee Moon|Television|1977|rock|5
Stayin' Alive|Bee Gees|1977|disco|1
I Will Survive|Gloria Gaynor|1978|disco|1
Le Freak|Chic|1978|disco|2
Born to Be Alive|Patrick Hernandez|1979|disco|1
September|Earth, Wind & Fire|1978|disco|2
Superstition|Stevie Wonder|1972|soul|2
Let's Stay Together|Al Green|1971|soul|3
I Feel Love|Donna Summer|1977|electro|3
Rapper's Delight|The Sugarhill Gang|1979|rap|3
Les Lacs du Connemara|Michel Sardou|1981|fr|1
Femme libérée|Cookie Dingler|1984|fr|2
Voyage voyage|Desireless|1986|fr|1
Joe le taxi|Vanessa Paradis|1987|fr|1
L'Aventurier|Indochine|1982|fr|2
Marcia Baïla|Les Rita Mitsouko|1984|fr|2
Quelque chose de Tennessee|Johnny Hallyday|1985|fr|2
Billie Jean|Michael Jackson|1982|pop|1
Like a Prayer|Madonna|1989|pop|1
Take On Me|a-ha|1985|pop|1
Running Up That Hill|Kate Bush|1985|pop|3
Sweet Dreams|Eurythmics|1983|pop|1
Livin' on a Prayer|Bon Jovi|1986|rock|1
With or Without You|U2|1987|rock|1
Boys Don't Cry|The Cure|1980|rock|3
There Is a Light That Never Goes Out|The Smiths|1986|rock|4
Pump Up the Jam|Technotronic|1989|electro|2
Blue Monday|New Order|1983|electro|3
I Wanna Dance with Somebody|Whitney Houston|1987|soul|1
Celebration|Kool & The Gang|1980|disco|1
Walk This Way|Run-DMC|1986|rap|3
The Message|Grandmaster Flash|1982|rap|4
Foule sentimentale|Alain Souchon|1993|fr|2
Pour que tu m'aimes encore|Céline Dion|1995|fr|1
Aïcha|Khaled|1996|fr|1
Savoir aimer|Florent Pagny|1997|fr|2
Tomber la chemise|Zebda|1998|fr|2
Le vent nous portera|Noir Désir|2001|fr|2
Wannabe|Spice Girls|1996|pop|1
...Baby One More Time|Britney Spears|1998|pop|1
Torn|Natalie Imbruglia|1997|pop|2
Smells Like Teen Spirit|Nirvana|1991|rock|1
Wonderwall|Oasis|1995|rock|1
Creep|Radiohead|1992|rock|2
Zombie|The Cranberries|1994|rock|1
Say It Ain't So|Weezer|1994|rock|5
Around the World|Daft Punk|1997|electro|2
What Is Love|Haddaway|1993|electro|1
Insomnia|Faithless|1995|electro|3
Music Sounds Better with You|Stardust|1998|electro|3
Killing Me Softly With His Song|Fugees|1996|soul|1
No Scrubs|TLC|1999|soul|3
Gangsta's Paradise|Coolio|1995|rap|1
Je danse le Mia|IAM|1993|rap|2
Caroline|MC Solaar|1991|rap|3
La Tribu de Dana|Manau|1998|rap|1
Je veux|ZAZ|2010|fr|1
Toi + Moi|Grégoire|2008|fr|1
Caravane|Raphael|2005|fr|2
J'traîne des pieds|Olivia Ruiz|2005|fr|3
Si seulement je pouvais lui manquer|Calogero|2004|fr|2
Can't Get You Out of My Head|Kylie Minogue|2001|pop|1
Rehab|Amy Winehouse|2006|soul|1
Umbrella|Rihanna|2007|pop|1
Viva la Vida|Coldplay|2008|pop|1
Seven Nation Army|The White Stripes|2003|rock|1
Mr. Brightside|The Killers|2003|rock|2
Last Nite|The Strokes|2001|rock|4
Take Me Out|Franz Ferdinand|2004|rock|3
Crazy in Love|Beyoncé|2003|soul|1
Lose Yourself|Eminem|2002|rap|1
Hey Ya!|OutKast|2003|rap|2
Love Generation|Bob Sinclar|2005|electro|2
One More Time|Daft Punk|2000|electro|1
D.A.N.C.E.|Justice|2007|electro|3
Alors on danse|Stromae|2009|electro|1
Papaoutai|Stromae|2013|fr|1
Dernière danse|Indila|2013|fr|1
Christine|Christine and the Queens|2014|fr|2
Balance ton quoi|Angèle|2018|fr|1
Je vole|Louane|2015|fr|1
Basique|Orelsan|2017|rap|2
Uptown Funk|Mark Ronson|2014|disco|1
Get Lucky|Daft Punk|2013|disco|1
Rolling in the Deep|Adele|2010|soul|1
Shape of You|Ed Sheeran|2017|pop|1
Royals|Lorde|2013|pop|2
Bad Guy|Billie Eilish|2019|pop|1
Do I Wanna Know?|Arctic Monkeys|2013|rock|2
The Less I Know the Better|Tame Impala|2015|rock|3
Wake Me Up|Avicii|2013|electro|1
Midnight City|M83|2011|electro|3
HUMBLE.|Kendrick Lamar|2017|rap|2
L'enfer|Stromae|2022|fr|2
Mon amour|Slimane|2023|fr|2
Blinding Lights|The Weeknd|2019|pop|1
Levitating|Dua Lipa|2020|disco|1
Flowers|Miley Cyrus|2023|pop|1
As It Was|Harry Styles|2022|pop|1
Beggin'|Måneskin|2017|rock|2
Houdini|Dua Lipa|2023|electro|3
Leave the Door Open|Silk Sonic|2021|soul|3
L'Odeur de l'essence|Orelsan|2021|rap|3
Rockin' Around the Christmas Tree|Brenda Lee|1958|noel|2
Christmas (Baby Please Come Home)|Darlene Love|1963|noel|3
Feliz Navidad|José Feliciano|1970|noel|1
Petit Papa Noël|Tino Rossi|1946|noel|1
Merry Xmas Everybody|Slade|1973|noel|3
Last Christmas|Wham!|1984|noel|1
Driving Home for Christmas|Chris Rea|1986|noel|2
Fairytale of New York|The Pogues|1987|noel|3
All I Want for Christmas Is You|Mariah Carey|1994|noel|1
White Christmas|Bing Crosby|1942|noel|1
Santa Tell Me|Ariana Grande|2014|noel|2
Mistletoe|Justin Bieber|2011|noel|2
Snowman|Sia|2017|noel|3
Jingle Bell Rock|Bobby Helms|1957|noel|2
Ue o Muite Arukō|Kyu Sakamoto|1961|jp|1|上を向いて歩こう;Sukiyaki|坂本九
Mayonaka no Door|Miki Matsubara|1979|jp|2|真夜中のドア;Stay With Me|松原みき
Plastic Love|Mariya Takeuchi|1984|jp|2|プラスティック・ラヴ|竹内まりや
Linda Linda|The Blue Hearts|1987|jp|3|リンダリンダ|ザ・ブルーハーツ
Kawa no Nagare no Yō ni|Hibari Misora|1989|jp|3|川の流れのように|美空ひばり
Zankoku na Tenshi no Tēze|Yoko Takahashi|1995|jp|1|残酷な天使のテーゼ;A Cruel Angel's Thesis|高橋洋子
First Love|Hikaru Utada|1999|jp|2||宇多田ヒカル;Utada Hikaru
Blue Bird|Ikimono-gakari|2008|jp|2|ブルーバード|いきものがかり;Ikimonogakari
Lemon|Kenshi Yonezu|2018|jp|2||米津玄師
Gurenge|LiSA|2019|jp|1|紅蓮華|
Pretender|Official HIGE DANdism|2019|jp|3||Official髭男dism
Yoru ni Kakeru|YOASOBI|2019|jp|2|夜に駆ける;Racing into the Night|
Shinunoga E-Wa|Fujii Kaze|2020|jp|2|死ぬのがいいわ|藤井風
Idol|YOASOBI|2023|jp|1|アイドル|
Yue Liang Dai Biao Wo De Xin|Teresa Teng|1977|cn|1|月亮代表我的心;The Moon Represents My Heart|鄧麗君;邓丽君
Tian Mi Mi|Teresa Teng|1979|cn|1|甜蜜蜜|鄧麗君;邓丽君
Shanghai Tan|Frances Yip|1980|cn|2|上海灘;上海滩|葉麗儀;叶丽仪
Yi Wu Suo You|Cui Jian|1986|cn|3|一無所有;一无所有|崔健
Hai Kuo Tian Kong|Beyond|1993|cn|2|海闊天空;海阔天空|
Peng You|Wakin Chau|1997|cn|2|朋友|周華健;周华健;Emil Chau
Hong Dou|Faye Wong|1998|cn|3|紅豆;红豆|王菲
Qi Li Xiang|Jay Chou|2004|cn|2|七里香|周杰倫;周杰伦
Jiang Nan|JJ Lin|2004|cn|3|江南|林俊傑;林俊杰
Tong Hua|Michael Wong|2005|cn|2|童話;童话|光良
Qing Hua Ci|Jay Chou|2007|cn|2|青花瓷|周杰倫;周杰伦
Xiao Ping Guo|Chopsticks Brothers|2014|cn|1|小蘋果;小苹果|筷子兄弟
Guang Nian Zhi Wai|G.E.M.|2016|cn|2|光年之外|鄧紫棋;邓紫棋`;
export const CATALOGUE = RAW.trim().split('\n').map(l => {
  const [title, artist, year, style, d, alt = '', artistAlt = ''] = l.split('|'), list = x => x.split(';').filter(Boolean);
  return { title, artist, year: +year, style, d: +d, alt: list(alt), artistAlt: list(artistAlt) };
});
// Japonais et chinois : uniquement sur demande, et jamais mélangés aux autres dans les mauvaises réponses.
const ASIA = ['jp', 'cn'];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function pickFallback({ decades, styles, level, need, exclude = [] }) {
  const out = new Set(exclude.map(s => s.toLowerCase()));
  const okD = s => !decades.length || s.style === 'noel' || decades.includes(Math.floor(s.year / 10) * 10);
  const okS = s => styles.length ? styles.includes(s.style) : s.style !== 'noel';
  const score = s => (okD(s) ? 0 : 20) + (okS(s) ? 0 : 25) + Math.abs(s.d - level) * 2
    + (out.has(`${s.title} - ${s.artist}`.toLowerCase()) ? 12 : 0) + Math.random() * 3;
  const songs = CATALOGUE.filter(s => !ASIA.includes(s.style) || styles.includes(s.style)).map(s => [score(s), s]).sort((a, b) => a[0] - b[0]).slice(0, need).map(x => x[1]);
  return songs.map(s => {
    const near = shuffle(CATALOGUE).filter(o => o.artist !== s.artist && o.title !== s.title && (o.style === s.style || !ASIA.includes(o.style) && !ASIA.includes(s.style)))
      .sort((a, b) => (Math.abs(a.year - s.year) + (a.style === s.style ? 0 : 12)) - (Math.abs(b.year - s.year) + (b.style === s.style ? 0 : 12)));
    return { title: s.title, artist: s.artist, alt: s.alt, artistAlt: s.artistAlt, year: s.year, d: s.d,
      wrongArtists: [...new Set(near.map(o => o.artist))].slice(0, 3), wrongTitles: near.slice(0, 3).map(o => o.title) };
  }).sort((a, b) => a.d - b.d);
}
