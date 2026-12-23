# 3D 工業機台結構規格書：精密龍門＋掃描振鏡平台（聖誕光電遊戲整合版）
**專案基準：** Dual-Drive Gantry + 2D/3D Galvo Scanner (ABLH91000 / AGS15000 Class)  
**遊戲主題：** 《聖誕光電：300萬微米的奇蹟》(Santa's Photonic Precision: Project 3M)  
**用途：** 提供給 Antigravity 進行 3D 資產建構、材質渲染與 Three.js 互動網頁遊戲開發

---

## 1. 空間座標系與組裝層級（Kinematics & Scene Hierarchy）
建議採用 **Y-Up 右手座標系**（單位：`mm` 或正規化比例 `1 unit = 100 mm`），由下而上建立嚴格的父子層級（Parent-Child Hierarchy）。

> **遊戲化開發要求：** 請將以下標示為 `[可拆裝模組]` 的子群組寫成**獨立可切換顯示（或可移動）的 `THREE.Group`**，方便在第一階段分散至 7 個雪地村落供玩家收集，並在第二階段於工作室內依層級透過 Ghost Mesh 吸附組裝。

```text
Root_Machine_Assembly
 ├── 01_Base_Stand_And_Isolators (底座鋼構與主動防震系統 — 工作室預置起點)
 │    ├── Steel_Weldment_Cabinet (1000 × 940 × 187 mm)
 │    ├── Leveling_Feet_x4 (四角重型水平調整腳座)
 │    └── Pneumatic_Air_Isolators_x4 (四角主動氣動防震器 + 壓力錶 + 氣壓管)
 ├── Control_Cabinet [可拆裝模組：馴鹿發電站收集] (獨立電控設備櫃)
 ├── Laser_Cavity [可拆裝模組：極光冰川村收集] (雷射腔體光源模組)
 ├── Precision_Controller [可拆裝模組：精靈時計村收集] (精密運動控制系統)
 ├── 02_Master_Granite_Datum [可拆裝模組：巨石採礦村收集] (花崗岩主基準平台)
 │    ├── Granite_Base_Slab (1080 × 1020 × 112 mm，頂面標高 Y = 402 mm)
 │    ├── Stationary_Workpiece_Chuck (680 × 640 × 125 mm，靜止式真空吸盤載台，放置薑餅人餅乾)
 │    └── Granite_Side_Risers_x2 (左右雙側縱向花崗岩墊塊，115 × 940 × 225 mm)
 │         ├── Linear_Motor_Stator_Tracks_x2 (雙邊線性馬達定子銅線圈滑軌)
 │         └── Cable_Drag_Chains_x2 (雙側高柔性拖鏈)
 └── 03_Moving_Gantry_Bridge_Group [可拆裝模組：齒輪木屋村收集] (Y 軸雙驅動移動龍門橫樑 — 沿 Z 軸前後移動)
      ├── Gantry_Air_Bearing_Trucks_x2 (雙側氣浮軸承滑座)
      ├── Gantry_Crossbeam (跨距 980 mm × 115 × 135 mm 黑色硬質陽極橫樑)
      ├── Dual_Chrome_Guide_Rails (橫樑正面雙條精密鍍鉻直線導軌)
      └── 04_X_Axis_Optical_Carriage [與龍門同步收集] (X 軸滑座 — 沿 X 軸左右移動)
           └── 05_Z_Axis_And_Galvo_Head [可拆裝模組：鐘樓天文台收集] (Z 軸升降模組 — 沿 Y 軸上下對焦)
                ├── Beam_Expander_Tube [可拆裝模組：水晶工坊收集] (擴束鏡筒與光路系統)
                ├── 2D_3D_Galvo_Scanner_Box (振鏡掃描頭主體 + 藍色陽極飾板)
                ├── F_Theta_Objective_Lens (底部大口徑 F-Theta 遠心場鏡)
                └── Laser_FOV_Scan_Cone (半透明青色四角錐雷射掃描視野包絡)
```

---

## 2. 四大核心模組幾何與細節特徵

### ① 底座鋼構與防震系統（Base Stand & Vibration Isolation）
* **底座結構：** 工業深灰碳鋼焊接機櫃，四角設有內凹式檢修艙（Corner Inspection Bays），讓防震器在等角視角下清晰可見。
* **防震元件（氣動主動防震器，自然頻率 $f_n \approx 1.5\text{ Hz}$）：** 上下多螺栓銀色鋁合金法蘭盤、中間深灰圓柱氣室（內部包覆黑色橡膠空氣彈簧波紋管與金色活塞）、外側機械式自動水平閥連桿、圓形指針壓力錶與藍色 PU 氣壓管。

### ② 花崗岩主基準與雙側墊塊（Master Granite Base & Dual Risers）
* **材質質感：** 精密研磨「泰山黑／濟南青」花崗岩（Black/Dark-Grey Precision Granite），表面帶有細微黑白雲母與石英結晶顆粒紋理，邊緣做 $45^\circ$ 精密倒角。
* **幾何配置：**
  * **主底板：** 厚實高剛性花崗岩平板，側面鑲嵌不鏽鋼螺紋襯套（Threaded Inserts）。
  * **雙縱向墊塊（Risers）：** 沿花崗岩左右兩側平行升起兩道花崗岩長條基座，頂面安裝線性馬達定子（可見裸露的琥珀色漆包銅線圈繞組與光學尺讀頭）。
  * **中央靜止工件盤：** 固定於花崗岩中央（工件零慣量移動），遊戲第三階段將放上**剛烤好的圓形薑餅人餅乾**，雷射完成後透過顯微鏡視角顯示密密麻麻的 **300 萬個微米級聖誕老人浮雕圖騰**。

### ③ 精密龍門橫樑（Dual-Drive Gantry Bridge）
* **結構特徵：** 橫跨左右兩側花崗岩墊塊的高剛性黑色硬質陽極處理（Hard-Coat Black Anodized）鋁合金／鑄鐵橫樑，兩端由銀色氣浮軸承滑座支撐。
* **運動機構：** 橫樑正面配置上下兩條高光澤鍍鉻直線導軌（Chrome Rails）與線性馬達動子，驅動中央的「X 軸＋Z 軸光學滑座」左右高速移動。

### ④ 掃描振鏡光學頭（2D/3D Galvo Scanner & F-Theta Lens）
* **由上而下堆疊結構：**
  1. **垂直 Z 軸滑台：** 黑色背板搭配雙鍍鉻微導軌與鈦灰色升降滑板。
  2. **光束擴束器（Beam Expander）：** 銀色精密陽極圓柱鏡筒。
  3. **Galvo 振鏡主機箱：** 黑色陽極立方體機殼，正面鑲嵌金屬藍色陽極銘牌飾板（內含 X/Y 高速擺動反射鏡）。
  4. **F-Theta 聚焦場鏡：** 底部大直徑銀色陽極圓柱物鏡座，向下投射出半透明青綠色（`#2dd4bf`）四稜錐狀掃描視野包絡（FOV Scan Cone）與中央高亮度青色雷射光束（`#22d3ee`）。

---

## 3. PBR 材質與雙光影模式設定（給 Antigravity 渲染引擎）

| 部件名稱 | Base Color (Hex) | Roughness | Metalness | 補充視覺細節 |
| :--- | :---: | :---: | :---: | :--- |
| **精密花崗岩 (Granite)** | `#252A30` / `#8F9AA3` | `0.62` | `0.12` | 高頻黑白灰礦物噪點貼圖 (Procedural Speckle) |
| **黑色硬質陽極 (Black Anodized)** | `#14181F` | `0.34` | `0.82` | 邊緣微弱高光倒角線 (`#94A3B8`, opacity `0.16`) |
| **航太銀陽極 (Anodized Silver)** | `#CBD5E1` | `0.25` | `0.88` | 滑座、法蘭盤、F-Theta 鏡筒外殼 |
| **鈦灰陽極 (Titanium Grey)** | `#7C8288` | `0.32` | `0.84` | Z 軸滑板、結構轉接件 |
| **鍍鉻直線導軌 (Chrome Rail)** | `#F8FAFC` | `0.14` | `0.96` | 鏡面級金屬反射 |
| **線性馬達銅線圈 (Copper Coil)** | `#D97706` | `0.28` | `0.92` | 帶有微弱暖橘自發光 (`#92400E`, intensity `0.3`) |
| **Aerotech 經典藍飾板 (Accent Blue)** | `#0284C7` | `0.35` | `0.65` | 振鏡正面飾板、氣壓管線 |
| **雷射光束與掃描錐 (Laser FOV)** | `#22D3EE` / `#2DD4BF` | `0.10` | `0.00` | Additive / Translucent 發光材質 (Opacity `0.18`–`0.9`) |
| **剛烤好的薑餅人餅乾 (Cookie)** | `#B45309` | `0.85` | `0.00` | 烘烤微焦表面質感，搭配 `micro_santa.png` 顯微鏡彩蛋 |

* **雙光影切換模式（Dual Lighting Mode）：**
  * **探索與組裝階段（Santa's Workshop Mode）：** 暖黃色壁爐／木屋環境光（`#fde68a` ambient + `#ea580c` point light），營造溫馨反差萌。
  * **雷射雕刻過關階段（Exhibition Studio Mode）：** 按下 `START LASER` 後平滑轉暗，切換為深邃暗色展示廳背景（`#070A0F` + `FogExp2`），開啟三點式工業布光（主冷白光 `#FFFFFF`、右後青藍輪廓光 `#38BDF8`、半球光 `#DBEAFE` / `#1E293B`）與 ACES Filmic 色調映射。

---

## 4. 可直接複製給 Antigravity 的 Prompt 提示詞（英文版）

> **Prompt for Antigravity (Modular 3D CAD + Santa's Workshop Integration):**  
> "Create a modular 3D **Dual-Drive Gantry Laser Micromachining System** (`ABLH91000 / AGS15000 Class`) designed to be assembled inside **Santa's Cozy Wooden Workshop**. Structure each major sub-assembly (`01_Base_Stand_And_Isolators`, `02_Master_Granite_Datum`, `03_Moving_Gantry_Bridge_Group`, `04_X_Axis_Optical_Carriage`, `05_Z_Axis_And_Galvo_Head`, plus `Laser_Cavity`, `Beam_Expander_Tube`, `Precision_Controller`, and `Control_Cabinet`) as an **independent toggleable/movable Three.js Group** so they can be scattered across snow villages for collection and snapped together on ghost-mesh blueprints in the workshop.  
> 1. **Base Stand & Isolation:** Heavy dark-steel cabinet (`#171C24`) with open corner bays housing four pneumatic active air isolators (`#334155` cylinders, `#CBD5E1` multi-bolt flanges, analog pressure gauges, `#38BDF8` coiled air tubes).  
> 2. **Master Granite Datum:** Speckled dark-grey precision granite slab (`#252A30`, roughness 0.62) supporting a stationary central vacuum chuck holding a **freshly baked round gingerbread cookie** (`#B45309` baked texture, replacing the silicon wafer), flanked by two parallel granite risers topped with exposed amber copper linear motor stator coils (`#D97706`) and black cable drag chains.  
> 3. **Dual-Drive Gantry Bridge:** Hard-coat black anodized gantry crossbeam (`#14181F`) riding on silver air-bearing trucks across the granite risers, featuring dual polished chrome linear guide rails (`#F8FAFC`).  
> 4. **2D/3D Galvo Scanner Head:** Mounted on a vertical Z-axis slide at the center of the bridge, comprising a silver beam expander cylinder, a black anodized Galvo scan head cube with a metallic blue (`#0284C7`) faceplate, and a large-aperture silver F-Theta lens projecting a translucent cyan (`#2DD4BF`) pyramidal FOV scan cone and high-energy cyan laser beam (`#22D3EE`) onto the cookie surface.  
> **Dual Lighting Mode:** Default to warm golden fireplace/workshop lighting (`#FDE68A` ambient + `#EA580C` fireplace point light) during exploration and assembly; when engraving starts, smoothly dim workshop lights and transition into dark exhibition studio lighting (`#070A0F` fog, `#FFFFFF` key light, `#38BDF8` rim light, ACES Filmic tone mapping)."