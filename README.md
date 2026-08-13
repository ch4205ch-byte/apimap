# 두 점 사이

OpenStreetMap Nominatim으로 실제 장소를 검색하고 두 지점 사이의 직선거리를 계산하는 웹앱입니다.

## Netlify 배포

1. 이 폴더를 GitHub 저장소에 push합니다.
2. Netlify에서 **Add new site → Import an existing project**를 선택합니다.
3. GitHub 저장소를 연결합니다.
4. 별도의 빌드 명령 없이 **Deploy**를 누릅니다. `netlify.toml`이 배포 폴더와 Function을 자동 설정합니다.

## 로컬 실행

Netlify CLI가 있다면 프로젝트 폴더에서 아래 명령으로 Function을 포함해 실행할 수 있습니다.

```bash
npx netlify dev
```

Netlify CLI 없이 화면과 검색 Function을 함께 확인하려면 다음 명령을 사용할 수도 있습니다.

```bash
node dev-server.js
```

장소 검색에는 OpenStreetMap의 Nominatim을 사용하며, 계산값은 도로 주행거리가 아닌 두 좌표 사이의 대권거리(직선거리)입니다. “지도에서 보기”는 OpenStreetMap 경로 화면을 새 탭으로 엽니다.

검색 데이터 © OpenStreetMap contributors
