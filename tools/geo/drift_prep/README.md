# 大陆漂移（活页 drift）的数据怎么来的

在一个临时文件夹里依次跑（Python：shapely numpy pillow scipy pymupdf；`LB_ROOT` 指向仓库的绝对路径）：

1. 岸线：`curl 'https://gws.gplates.org/reconstruct/coastlines/?time=0&model=MULLER2019' > c_MULLER2019.json`；转动：`curl 'https://gws.gplates.org/rotation/get_quaternions?times=0,5,…,200&pids=101,102,201,701,702,503,301,501,801,802,806&model=MULLER2019' > q.json`。模型：Müller 等 2019，doi:10.1029/2018TC005462，CC BY。
2. `get.py`、`pid.py`：每一块岸线属于哪个板块。（脚本里的 /tmp/drift 换成自己的文件夹）
3. `prep1.py`：并成 11 块大陆。亚欧大陆当成一整块；台湾岛、海南岛和大陆在同一块里。
4. `trace.py`：把课本图 3.24 和真实的南美洲、非洲对上（中位误差约 0.75 像素）。
5. `prep2.py`：写出 `src/lessons/data/drift.js`、`drift_land.png`（陆地）、`drift_strata.png`（古老地层 A、B，照图 3.24 描）、`drift_shelf.png`（水深不到 2000 米、连着大陆的浅海；要 `/tmp/plates/etopo.csv`，来源见 `plates_prep.py`）。

中龙化石的产地：Paleobiology Database，Mesosauridae（`https://paleobiodb.org/data1.2/occs/list.json?base_name=Mesosauridae&show=coords`），塞阿拉州孤零零的一处没有收。

核对：`node tools/geo/drift_check.mjs`
