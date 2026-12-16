# 포캐 엘리트 시뮬

포켓캐치 온라인(pokecatch-online.app)의 **실제 전투 코드**로 엘리트 승률을 계산하는 도구야.
전설 메가레이드 8종 · 전설 보스 60종 · 리그 6지방, 그리고 자동 추천 조합까지 돼.
세이브는 읽기만 하고, 게임 서버엔 아무것도 보내지 않아.

## 1. 북마크 버전 (PC·안드로이드, 추천)

크롬 북마크를 하나 만들고 URL 칸에 아래 한 줄을 넣어.

```
javascript:(()=>{let d=document.getElementById('pcsim');if(d){d.style.display='block';return}fetch('https://raw.githubusercontent.com/conwater0619/pokecatch-sim/main/sim.js?'+Date.now()).then(r=>r.text()).then(t=>(0,eval)(t)).catch(e=>document.body.insertAdjacentHTML('beforeend','<p style="position:fixed;top:0;left:0;background:#fff;padding:8px;z-index:2147483647">시뮬 코드를 못 받았어: '+e+'</p>'))})()
```

쓸 때
1. 새 탭에서 `https://pokecatch-online.app/robots.txt` 열기 (게임 탭 X)
2. PC: 북마크바에서 클릭 / 안드로이드: 주소창에 북마크 이름 입력 → 별 모양 항목 누르기
3. 그 브라우저에 있는 게임 세이브로 바로 시뮬 창이 뜸

## 2. 웹페이지 버전 (친구에게 링크로)

https://conwater0619.github.io/pokecatch-sim/

게임 탭에서 F12 → Console → `copy(localStorage.getItem('gachamon-save-v1'))` 로 세이브를 복사해서 붙여넣으면 돼.

## 참고
- 게임이 업데이트되면 작동이 안 될 수 있음
- 시뮬 결과는 확률이라 판 수가 적으면 몇 % 정도 흔들림
