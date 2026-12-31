# 一枚银币的八百年

**在线看：<https://acow337.github.io/birth-of-capitalism/>**

一个讲资本主义如何诞生、凭什么运转、又靠什么机制一再翻新的动画网站。讲故事的是一枚 1200 年铸造的银便士。十九幕动画，六个能动手的实验，全片大约二十分钟。

![封面](docs/cover.jpg)

![几个片段](docs/preview.gif)

## 怎么看

用浏览器打开 `index.html` 就行，双击它也可以。不用安装，不用联网。

想发给别人，发 `standalone.html` 这一个文件就够了，样式和脚本都合在里面。

| 操作 | 效果 |
| --- | --- |
| 往下滚 | 滚到哪一幕，哪一幕就开演 |
| 点画面，或按空格 | 暂停、继续 |
| 左右方向键 | 上一句、下一句 |
| F | 全屏 |
| 连播 | 一幕放完，自动翻到下一幕 |
| 旁白 | 用系统自带的中文语音念台词，念完一句再放下一句 |
| 声音 | 打开现场合成的配乐，每一幕的调子不同 |
| 目录 | 跳到任意一幕 |

电脑、平板、手机都能看，手机上镜头会换一套取景。系统里开了“减弱动态效果”的话，画面会停在每一句的结尾，由你自己往后翻。

## 讲了什么

![十九幕](docs/acts.jpg)

**第一部　诞生**

1. 庄园：有钱、有市集，可是土地和劳动很少拿来买卖
2. 黑死病：人少了一半，活下来的人开始有本钱讨价还价
3. 账本与汇票：银行家怎么让钱走得比人快，复式记账又记清了什么
4. 大洋：白银、奴隶贸易和三大洋织成的一张网
5. 公司：东印度公司把一趟拿命赌的航行，切成人人买得起的股份
6. 圈地：公地围起来以后，失去土地的人往哪里去
7. 蒸汽：纺 100 磅棉纱，从五万小时缩到三百小时
8. 合流：资本主义为什么没有生日，各家学派又怎么解释

**第二部　原理**

9. 钱生钱：资本、雇佣劳动和积累
10. 分工：斯密的扣针作坊，和一件跑遍半个地球的衬衫
11. 价格：巴西下了一场霜，全世界是怎么知道的
12. 利润：衬衫剩下的 15 块归谁，马克思、新古典和熊彼特有三种说法

**第三部　机制**

13. 竞争：四家灯具厂的价格战，和创造性毁灭
14. 信用：银行怎么造出钱来，又怎么被挤垮
15. 危机：1929 年，2008 年，和借钱借过头的三种人
16. 集中：一百个人扔公平的硬币，钱还是聚到少数人手里
17. 账外：烟囱里的黑烟该记在谁账上
18. 国家：画线、吹哨、装护栏，各国推到了不一样的位置

**终幕**

19. 对账：好的一栏和坏的一栏，一起念

有争议的地方，页面里单列了“还在争的”，把不同说法摆在一起，不替读者下结论。

### 六个实验

| 在哪一幕 | 玩什么 |
| --- | --- |
| 5 公司 | 一百枚银币，押一条船还是分到二十条船上 |
| 9 钱生钱 | 赚来的钱投回去多少，五十年后差多远 |
| 11 价格 | 给一杯咖啡定价，然后来一场霜冻 |
| 14 信用 | 100 块能变成多少存款，再放一个谣言出去 |
| 15 危机 | 借几倍的钱买房，跌多少会清零 |
| 16 集中 | 一百个人配对扔硬币，加不加税 |

## 项目结构

没有框架，没有依赖，也不用构建。画面全部用 Canvas 现场画，配乐用 Web Audio 现场合成，除了标签页上的小图标，仓库里没有图片素材，也没有音频文件（`docs/` 里的图只给这份说明用）。

```
index.html            页面和全部正文
standalone.html       单文件版，由 tools/bundle.mjs 生成
css/style.css         样式
js/main.js            目录、顶栏，把各部分接起来
js/hero.js            封面上的银币和年份转盘
js/core/util.js       数学小工具、缓动、随机数
js/core/ink.js        画笔：网纹、雕刻排线、标签和文字
js/core/player.js     放映机：时间轴、镜头、控制条、自动播放
js/core/audio.js      配乐、音效和旁白
js/art/               人物、器物、房子、车船、机器、地图
js/scenes/            十九幕，一幕一个文件
js/labs/              六个实验
tools/bundle.mjs      生成单文件版
assets/favicon.svg    标签页图标
```

### 怎么改

台词和画面都在 `js/scenes/` 里。每一幕由若干句组成，画面是时间的函数，所以可以随意暂停、拖动、重放：

```js
CAP.scene({
  id: 'company', title: '公司', pal,   // pal 是这一幕的墨色
  beats: [
    // d 秒数，year 右上角的年份，cam 镜头 [中心 x, 中心 y, 放大倍数]，m 窄屏取景，text 台词
    { d: 8.5, year: 1599, cam: [800, 460, 1.04], m: [840, 960], text: '去东印度跑一趟要一两年。……' },
  ],
  draw(c, s) {
    // 画布坐标固定是 1600 × 900
    // s.t 是已经放了多少秒；s.p(2, 1, 0.8) 是第 3 句开始 1 秒后、历时 0.8 秒的进度，从 0 到 1
  }
});
```

页面上的介绍、数字和术语在 `index.html` 里直接改。改完想更新单文件版，运行（需要 Node.js）：

```bash
node tools/bundle.mjs
```

### 放到网上

整个仓库就是一个静态网站，放到任何静态托管都能用。用 GitHub Pages 的话，在仓库的 Settings → Pages 里选 `main` 分支的根目录。

## 数字从哪来

正文里的统计数字核对过出处，完整清单在网页末尾；哥伦布出航、《资本论》出版这类常见年份没有逐条列。几个关键的：

- [黑死病在英格兰](https://en.wikipedia.org/wiki/Black_Death_in_England)，[奴隶航程数据库](https://www.slavevoyages.org/)，[荷兰东印度公司](https://en.wikipedia.org/wiki/Dutch_East_India_Company)，[议会圈地](https://webtest.parliament.uk/about/living-heritage/transformingsociety/towncountry/landscape/overview/enclosingland)
- [纺织工时](https://en.wikipedia.org/wiki/Textile_manufacture_during_the_British_Industrial_Revolution)，[《国富论》原文](https://www.gutenberg.org/files/3300/3300-h/3300-h.htm)，[照明要花多少工时](https://ourworldindata.org/grapher/hours-of-work-per-1000-lumen-hours)
- [现代经济里的货币创造（英格兰银行）](https://www.bankofengland.co.uk/quarterly-bulletin/2014/q1/money-creation-in-the-modern-economy)，[1929 年股灾（美联储历史）](https://www.federalreservehistory.org/essays/stock-market-crash-of-1929)，[世界不平等报告 2026](https://wir2026.wid.world/insight/executive-summary/)
- [二氧化碳浓度（NOAA）](https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_annmean_mlo.txt)，[预期寿命](https://ourworldindata.org/grapher/life-expectancy)，[赤贫](https://ourworldindata.org/extreme-poverty-in-brief)

衬衫的成本、街上的灯具厂、工厂的账页、咖啡摊、银行和扔硬币，都是为了看清一个道理而简化的模型，不能拿去预测，更不能拿去投资。讲故事的银币是虚构的，画里的人和场面是示意。

发现哪里写错了，欢迎开 issue，最好带上出处。

## In English

*The Eight Hundred Years of a Silver Coin* is an animated website, in Chinese, about how capitalism came to be, how it works, and the mechanisms that keep remaking it. It has nineteen hand-coded Canvas scenes narrated by a medieval silver penny, plus six interactive experiments, and runs about twenty minutes. There are no dependencies and no build step: open `index.html` in a browser.

## 许可

[MIT](LICENSE)
