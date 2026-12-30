const I18N_DICT = { en:{} };
Object.assign(I18N_DICT.en, {
  "저장에 실패했습니다 — 브라우저 저장 공간이 가득 찼을 수 있습니다.":
    "Couldn't save — your browser's storage may be full.",
  "Apps Script 브리지를 v{ver} 이상으로 배포해야 합니다":
    "Deploy the Apps Script bridge as v{ver} or newer",
  "웹 앱 URL 없음":
    "No web app URL",
  "연결 실패":
    "Connection failed",
  "웹 앱이 JSON이 아닌 응답을 보냈습니다 (배포 URL·권한 확인 필요)":
    "The web app returned something other than JSON (check the deployment URL and permissions)",
  "응답 시간 초과":
    "Timed out",
  "동기화 보류 · 로컬에 데이터 없음":
    "Sync on hold · no local data",
  "동기화 실패 · 나중에 다시 시도":
    "Sync failed · will try again later",
  "다른 기기 변경과 합침 · {hm}":
    "Merged with changes from another device · {hm}",
  "동기화 실패":
    "Sync failed",
  "다른 기기의 변경 감지 · 자동 저장 보류":
    "Changes found on another device · auto-save on hold",
  "다른 기기에서 더 최근에 저장한 내용이 있어 자동 동기화를 건너뛰었습니다. 설정에서 '지금 동기화'를 눌러 확인해 주세요.":
    "Another device saved more recently, so automatic sync was skipped. Open Settings and press “Sync now” to check.",
  "동기화됨 · {hm}":
    "Synced · {hm}",
  "설정에서 웹 앱 URL을 먼저 입력해 주세요.":
    "Enter the web app URL in Settings first.",
  "동기화 확인 중…":
    "Checking sync…",
  "연결 실패 · 기존 데이터 유지":
    "Connection failed · keeping existing data",
  "동기화 서버에 연결하지 못했습니다. 기존 데이터는 그대로 있습니다.":
    "Couldn't reach the sync server. Your existing data is untouched.",
  "이 기기와 다른 기기에서 바꾼 내용을 합쳤습니다.":
    "Merged the changes made on this device and another device.",
  "최신 상태 · {hm}":
    "Up to date · {hm}",
  "이미 최신 상태입니다.":
    "Already up to date.",
  "동기화 중…":
    "Syncing…",
  "이 기기에서 바꾼 내용을 올렸습니다.":
    "Uploaded the changes made on this device.",
  "다른 기기의 데이터를 받음 · {hm}":
    "Received data from another device · {hm}",
  "다른 기기에서 저장한 최신 데이터를 받았습니다.":
    "Received the latest data saved on another device.",
  "첫 동기화 진행 중…":
    "First sync in progress…",
  "이 기기의 데이터를 동기화 서버에 처음 등록했습니다.":
    "Registered this device's data on the sync server for the first time.",
  "동기화할 데이터 없음":
    "No data to sync",
  "{h}시간 {m}분":
    "{h}h {m}m",
  "{m}분":
    "{m}m",
  "입력":
    "Enter",
  "확인":
    "OK",
  "{n}월 {n2}일":
    "{mn} {n2}",
  "설정에서 시험·마감일을 등록하거나, 할 일을 추가할 때 '마감'을 체크해 보세요":
    "Register exams or deadlines in Settings, or check “Due” when you add a to-do",
  "{n}분 기록":
    "{n} min logged",
  "기록 없음":
    "No log",
  "기록 중 — {trTitle}":
    "Logging — {trTitle}",
  "아직 빈칸입니다. 지난 7일 평균은 {fmtClock}입니다.":
    "Nothing yet. The 7-day average is {fmtClock}.",
  "기록을 시작하면 10분마다 한 칸씩 채워집니다.":
    "Once you start logging, a cell fills in every 10 minutes.",
  "{filled}칸 채움 · 지난 7일 평균({fmtClock})을 넘었습니다.":
    "{filled} cells filled · over the 7-day average ({fmtClock}).",
  "· 지난 7일 평균까지 {fmtClock}":
    "· {fmtClock} to the 7-day average",
  "{filled}칸 채움{opt}":
    "{filled} cells filled{opt}",
  "기록 보기":
    "View log",
  "기록 시작":
    "Start logging",
  "할 일 {nTodo}":
    "To-dos {nTodo}",
  "일정 {nEv}":
    "Events {nEv}",
  "마감 {nDl}":
    "Due {nDl}",
  "기록 있음":
    "Has log",
  ", 오늘":
    ", today",
  "{n}월 {n2}일 {v}요일{opt}{opt2}":
    "{vl}, {mn} {n2}{opt}{opt2}",
  "오늘":
    "Today",
  "내일":
    "Tomorrow",
  "어제":
    "Yesterday",
  "{rel}일 뒤":
    "in {rel} {rel:day|days}",
  "{n}일 전":
    "{n} {n:day|days} ago",
  "마감":
    "Due",
  "할 일":
    "To-do",
  "종일":
    "All day",
  "일정":
    "Schedule",
  "공부":
    "Study",
  "수면":
    "Sleep",
  "{dow}요일 · {relLabel}":
    "{dl} · {relLabel}",
  "이 날짜에 할 일 추가":
    "Add a to-do for this date",
  "이 날에는 기록된 내용이 없습니다.":
    "Nothing recorded for this day.",
  "{shortDate} 날짜로 설정했습니다.":
    "Set to {shortDate}.",
  "취침":
    "Bed",
  "기상":
    "Wake",
  "{k} 시":
    "{k} hour",
  "{k} 분":
    "{k} minute",
  "목표 달성":
    "Goal reached",
  "목표보다 {fmtClock} 부족":
    "{fmtClock} short of the goal",
  "기록 없음 · 눌러서 적기":
    "No record · tap to enter",
  "{shortDate} 수면 기록 고치기":
    "Edit sleep log for {shortDate}",
  "기상 {wake} 기록":
    "Wake {wake} logged",
  "— 습관도 체크했습니다":
    "— habit checked too",
  "취침 {bed} 기록{opt}":
    "Bed {bed} logged{opt}",
  "{len}자":
    "{len} chars",
  "아직 비어 있음":
    "Still empty",
  "연속 {streak}일 · 전체 {total}개":
    "Streak {streak} {streak:day|days} · {total} total",
  "저장됨":
    "Saved",
  "경험카드":
    "Experience card",
  "원칙(에버그린)":
    "Principle (evergreen)",
  "없음":
    "None",
  "다 적음":
    "All filled",
  "한 칸 남음":
    "One box left",
  "두 줄이면 충분합니다":
    "Two lines are enough",
  "예정 {shortDate}":
    "Planned {shortDate}",
  "중요":
    "Important",
  "낮음":
    "Low",
  "완료 {shortDate}":
    "Done {shortDate}",
  "취소{opt}":
    "Cancelled{opt}",
  "결과: {result}":
    "Result: {result}",
  "이유: {reason}":
    "Reason: {reason}",
  "완료 표시":
    "Mark as done",
  "수정":
    "Edit",
  "할 일 취소 — 하지 않기로 함([-] ❌ 오늘)":
    "Cancel to-do — decided not to do it ([-] ❌ today)",
  "할 일 취소":
    "Cancel to-do",
  "불러오기 실패":
    "Couldn't load",
  "볼트 할 일을 불러오지 못했습니다.":
    "Couldn't load vault to-dos.",
  "이유: {vaultErr}":
    "Reason: {vaultErr}",
  "{openN}건 · 갱신 {hm}":
    "{openN} items · updated {hm}",
  "불러오는 중…":
    "Loading…",
  "오늘까지":
    "Through today",
  "이번 주(토요일까지)":
    "This week (through Saturday)",
  "{scName} 기한인 열린 항목이 없습니다.":
    "No open items due {scName}.",
  "날짜 없는 열린 항목이 없습니다.":
    "No open items without a date.",
  "열린 할 일이 없습니다.":
    "No open to-dos.",
  "완료·취소 {n}개":
    "Done · cancelled ({n})",
  "이 범위 밖 열린 항목":
    "Open items outside this range",
  "{n}개":
    "{n}",
  "· 다음 마감":
    "· next due",
  "전체 보기":
    "Show all",
  "과목":
    "Subject",
  "주제":
    "Topic",
  "{lb} 없음":
    "No {lb}",
  "+ 새 {lb}…":
    "+ New {lb}…",
  "Tasks.md의 ### {lb} — 고르지 않으면 '{sec}' 바로 아래":
    "### {lb} in Tasks.md — if none is picked, it goes right under '{sec}'",
  "새 {lb} 이름":
    "New {lb} name",
  "우선순위·시각·마감이 바뀌어 있어 접을 수 없습니다.":
    "Priority, time or deadline has been changed, so it can't be collapsed.",
  "웹 앱 응답에 할 일 목록이 없습니다 (브리지 버전 확인 필요)":
    "The web app response has no to-do list (check the bridge version)",
  "알 수 없는 오류":
    "Unknown error",
  "볼트 할 일을 불러오지 못했습니다 — {vaultErr}":
    "Couldn't load vault to-dos — {vaultErr}",
  "볼트 할 일 {n}개를 불러왔습니다.":
    "Loaded {n} vault {n:to-do|to-dos}.",
  "기준일 {d}":
    "as of {d}",
  "근거: {t}":
    "Basis: {t}",
  "첫 기록":
    "First entry",
  "변화 없음":
    "No change",
  "목표":
    "Goals",
  "목표 {n}":
    "Goal {n}",
  "{hint} (응답 형식이 옛 버전)":
    "{hint} (response format is from an old version)",
  "웹 앱 응답에 확률 시계열이 없습니다 (브리지 버전 확인 필요)":
    "The web app response has no probability series (check the bridge version)",
  "목표 확률을 불러오지 못했습니다 — {goalsErr}":
    "Couldn't load goal probabilities — {goalsErr}",
  "목표 기록 {n}행을 불러왔습니다.":
    "Loaded {n} goal {n:row|rows}.",
  "마지막 동기화 {hm}":
    "Last synced {hm}",
  "목표 확률을 불러오지 못했습니다.":
    "Couldn't load goal probabilities.",
  "이유: {goalsErr}":
    "Reason: {goalsErr}",
  "'지표' 표에 없는 key라 그래프에서 뺐습니다: {k} ({v}행)":
    "Left out of the chart because the key isn't in the metrics table: {k} ({v} rows)",
  "· 경고 {n}":
    "· {n} {n:warning|warnings}",
  "{n}개 지표 · 갱신 {hm}{opt}":
    "{n} {n:metric|metrics} · updated {hm}{opt}",
  "줄 {line}:":
    "line {line}:",
  "기록이 하나뿐이라 아직 추이가 없습니다. 값이 바뀌어 행이 늘면 여기에 그려집니다.":
    "There's only one record, so there's no trend yet. It will be drawn here once values change and rows are added.",
  "확률 시계열 표가 비어 있습니다. 노트의 '확률 시계열' 표를 확인해 주세요.":
    "The probability series table is empty. Check the “probability series” table in the note.",
  "최근 {DIL_DAYS}일 기록 없음":
    "No records in the last {DIL_DAYS} days",
  "앞 {DIL_DAYS}일 대비":
    "vs. {DIL_DAYS} days earlier",
  "성실성":
    "Diligence",
  "최근 {DIL_DAYS}일 · 확률에 직접 더하지 않는 전제 지표 · 80% 이상 좋음, 60% 미만 주의":
    "Last {DIL_DAYS} days · premise metrics that aren't added to the probability · 80%+ good, under 60% caution",
  "습관 달성률":
    "Habit completion",
  "{hits}/{slots}칸 · 지금 가장 긴 연속 {best}일":
    "{hits}/{slots} cells · longest current streak {best} days",
  "수면 목표 달성":
    "Sleep goal reached",
  "목표 {v}시간 이상 {ok}일 / 기록 {rec}일":
    "Goal {v}+ hours: {ok} days / logged {rec} days",
  "직전 값 대비, 하한·상한의 중앙값 기준":
    "Versus the previous value, based on the midpoint of the lower and upper bounds",
  "예상 {n} ·":
    "Expected {n} ·",
  "근거 약함":
    "weak evidence",
  "{goalShort} 달성 예상 {n}":
    "{goalShort} expected {n}",
  "{n}부터 {n2}까지":
    "{n} to {n2}",
  "{title} 확률 추이, {span}. 표시: {names}":
    "{title} probability trend, {span}. Showing: {names}",
  "{title} 확률 추이 ({span}) — {names}":
    "{title} probability trend ({span}) — {names}",
  "위 칩에서 그래프에 표시할 지표를 골라 주세요.":
    "Pick the metrics to chart from the chips above.",
  "날짜":
    "Date",
  "지표":
    "Metric",
  "범위":
    "Range",
  "직전":
    "Previous",
  "이정표":
    "Milestones",
  "{date} · 끝낸 이정표\n{label}\n{join}":
    "{date} · finished milestone\n{label}\n{join}",
  "영향: {impact}":
    "Impact: {impact}",
  "{opt} · 열린 이정표\n{label}{opt2}":
    "{opt} · open milestone\n{label}{opt2}",
  "이정표 띠, {n}부터 {n2}까지. 끝낸 이정표 {doneN}개, 열린 이정표 {openN}개":
    "Milestone strip, {n} to {n2}. {doneN} finished and {openN} open milestones",
  "이정표 띠 — 끝낸 {doneN} · 열린 {openN}":
    "Milestone strip — {doneN} finished · {openN} open",
  "열린 이정표를 불러오지 못했습니다(Tasks.md) ·":
    "Couldn't load open milestones (Tasks.md) ·",
  "날짜 없는 열린 이정표 {undated}개는 띠에 없습니다.":
    "{undated} undated open {undated:milestone isn't|milestones aren't} on the strip.",
  "{opt}점을 누르면 내용이 여기에 표시됩니다.{opt2}":
    "{opt}Tap a dot to see its details here.{opt2}",
  "{date} · 끝냄":
    "{date} · finished",
  "(영향 문구 없음)":
    "(no impact note)",
  "영향: {v}":
    "Impact: {v}",
  "이전 요청을 처리 중입니다.":
    "The previous request is still being processed.",
  "'{text}'\n\n결과를 한 줄로 남겨 두세요(비워도 됩니다). 점수·분포 같은 자세한 값은 해당 노트에 적습니다.":
    "'{text}'\n\nLeave the result in one line (you can leave it empty). Put detailed values such as scores or distributions in the note itself.",
  "결과 기록":
    "Record result",
  "예: 서류 탈락 / 55/80 / 합격":
    "e.g. Failed the documents round / 55/80 / Passed",
  "완료로 표시":
    "Mark as done",
  "볼트에 반영하지 못했습니다. 연결을 확인해 주세요.":
    "Couldn't write to the vault. Please check the connection.",
  "그 사이 Tasks.md가 바뀌어 최신 내용을 다시 불러왔습니다. 다시 눌러 주세요.":
    "Tasks.md changed in the meantime, so the latest content was reloaded. Please tap again.",
  "알 수 없음":
    "Unknown",
  "볼트 반영 실패: {v}":
    "Vault update failed: {v}",
  "'{text}' 완료로 표시했습니다.":
    "Marked '{text}' as done.",
  "'{text}' 완료를 해제했습니다.":
    "Unmarked '{text}' as done.",
  "볼트 변경이 되돌려졌습니다 — 옵시디언에서 Tasks.md를 고친 내용이 먼저 올라간 것 같습니다. 다시 눌러 주세요.":
    "The vault change was reverted — it looks like edits made to Tasks.md in Obsidian landed first. Please tap again.",
  "열린 할 일만 취소할 수 있습니다.":
    "Only open to-dos can be cancelled.",
  "'{text}'\n\n이 할 일을 취소할까요? Tasks.md에 [-] … ❌ 오늘로 남습니다(지워지지 않음). 이유를 한 줄로 남겨 두세요(비워도 됩니다). 되돌리려면 옵시디언에서 고칩니다.":
    "'{text}'\n\nCancel this to-do? It stays in Tasks.md as [-] … ❌ today (it isn't deleted). Leave a reason in one line (you can leave it empty). To undo, edit it in Obsidian.",
  "예: 범위가 바뀌어 필요 없음":
    "e.g. Not needed since the scope changed",
  "취소로 표시":
    "Mark as cancelled",
  "'{text}' 취소로 표시했습니다 — 옵시디언에서 Pull하면 보입니다.":
    "Marked '{text}' as cancelled — pull in Obsidian to see it.",
  "Tasks.md에 반영됐는지 확인하지 못했습니다. 목록을 다시 불러옵니다.":
    "Couldn't confirm it was written to Tasks.md. Reloading the list.",
  "{hint} — 취소를 쓰려면 필요합니다.":
    "{hint} — needed to use cancel.",
  "취소하지 못했습니다: {v}":
    "Couldn't cancel: {v}",
  "추가":
    "Add",
  "저장":
    "Save",
  "내용을 입력하세요.":
    "Enter some text.",
  "새 {subLabel} 이름을 입력하세요.":
    "Enter a name for the new {subLabel}.",
  "{hint} — 과목·주제를 옮기려면 필요합니다.":
    "{hint} — needed to move subjects and topics.",
  "'{text}' 수정했습니다.":
    "Edited '{text}'.",
  "브리지가 수정을 아직 지원하지 않습니다 — {hint}.":
    "The bridge doesn't support editing yet — {hint}.",
  "수정 실패: {v}":
    "Edit failed: {v}",
  "이월 {carried}":
    "Carried over {carried}",
  "구글 캘린더와 연결됨":
    "Linked to Google Calendar",
  "캘린더로 보내기":
    "Send to calendar",
  "삭제":
    "Delete",
  "이번 주":
    "This week",
  "날짜 없음":
    "No date",
  "전체":
    "All",
  "남은 할 일이 없습니다. 아래 완료 목록을 확인해 보세요.":
    "No to-dos left. Check the completed list below.",
  "할 일이 없습니다. 위에 입력해 추가하세요.":
    "No to-dos. Type one above to add it.",
  "완료한 할 일 {n}개":
    "Completed to-dos ({n})",
  "구글 캘린더의 일정도 함께 삭제할까요?\n취소를 누르면 할 일만 지우고 캘린더 일정은 남겨둡니다.":
    "Also delete the event in Google Calendar?\nIf you press Cancel, only the to-do is removed and the calendar event stays.",
  "'{text}' 삭제했습니다.":
    "Deleted '{text}'.",
  "캘린더에 등록했습니다 · {shortDate} {time}":
    "Added to the calendar · {shortDate} {time}",
  "{hint} — 과목·주제에 넣으려면 필요합니다.":
    "{hint} — needed to put items under subjects and topics.",
  "Tasks.md '{todoWhere}'에 추가했습니다{opt}":
    "Added to '{todoWhere}' in Tasks.md{opt}",
  "Tasks.md 추가 실패: {v}":
    "Couldn't add to Tasks.md: {v}",
  "'{text}' 추가했습니다.":
    "Added '{text}'.",
  "'{text}' 추가했습니다 · {shortDate} 마감":
    "Added '{text}' · due {shortDate}",
  "대시보드 할 일 {n}개를 Tasks.md '{section}' 섹션으로 옮길까요?\n옮긴 항목은 이 목록에서 지워집니다.":
    "Move {n} dashboard {n:to-do|to-dos} to the '{section}' section of Tasks.md?\nMoved items are removed from this list.",
  "{n}개를 Tasks.md '{section}'로 옮겼습니다.":
    "Moved {n} {n:item|items} to '{section}' in Tasks.md.",
  "옮기지 못했습니다: {v}":
    "Couldn't move: {v}",
  "삭제된 과목":
    "Deleted subject",
  "섹션":
    "Section",
  "1분 미만은 기록하지 않습니다.":
    "Logs under 1 minute aren't saved.",
  "포모도로 {round}회를 마쳤습니다.":
    "Pomodoro round {round} finished.",
  "지금 재고 있는 시간을 기록하지 않고 버릴까요?":
    "Discard the time currently being counted without logging it?",
  "긴":
    "long",
  "집중 {round}회 끝 — {opt}휴식 {pomoMin}분":
    "Focus round {round} done — {opt}break {pomoMin} min",
  "휴식 끝 — 다음 집중을 시작하세요":
    "Break over — start the next focus round",
  "시간 추적":
    "Time tracker",
  "포모도로 {pomoMin}분 · 휴식 {pomoMin2}분":
    "Pomodoro {pomoMin} min · break {pomoMin2} min",
  "스톱워치":
    "Stopwatch",
  "기록 중 · {hm} 시작":
    "Logging · started {hm}",
  "기록 종료":
    "Stop logging",
  "집중 {n}회차 · 남은 시간":
    "Focus round {n} · time left",
  "휴식 · 남은 시간 (집중 {round}회 끝)":
    "Break · time left (focus round {round} done)",
  "휴식 끝 · 집중 {round}회 끝":
    "Break over · focus round {round} done",
  "다음 집중 시작":
    "Start next focus round",
  "휴식":
    "Break",
  "방금 기록:":
    "Just logged:",
  "Tasks.md에서 완료 표시":
    "Mark done in Tasks.md",
  "Tasks.md에서 그 항목을 찾지 못했습니다 — 새로고침 뒤 할 일 카드에서 체크해 주세요.":
    "Couldn't find that item in Tasks.md — reload, then check it on the to-do card.",
  "'{trTaskText}' 완료로 표시했습니다.":
    "Marked '{trTaskText}' as done.",
  "(제목 없음)":
    "(untitled)",
  "Tasks.md 미완료 {n}개에서 고르기":
    "Pick from {n} open Tasks.md {n:item|items}",
  "Tasks.md에 미완료 항목이 없습니다":
    "No open items in Tasks.md",
  "Tasks.md를 불러오지 못했습니다":
    "Couldn't load Tasks.md",
  "Tasks.md 불러오는 중…":
    "Loading Tasks.md…",
  "과목 고르기":
    "Pick a subject",
  "Tasks.md 과목 없음":
    "No subjects in Tasks.md",
  "직접 입력…":
    "Type your own…",
  "· 포모도로 {pomoN}회":
    "· {pomoN} pomodoro {pomoN:round|rounds}",
  "오늘 {fmtClock}{opt}":
    "Today {fmtClock}{opt}",
  "찾는 항목이 없습니다.":
    "No matching items.",
  "{name} (할 일 없이 과목만)":
    "{name} (subject only, no to-do)",
  "미완료 항목이 없습니다.":
    "No open items.",
  "Tasks.md에 과목이 없습니다.":
    "There are no subjects in Tasks.md.",
  "시간 형식이 올바르지 않습니다. 예: 15:55-19:00":
    "The time format is invalid. e.g. 15:55-19:00",
  "{fmtHM} 기록했습니다{opt}.":
    "Logged {fmtHM}{opt}.",
  "오늘의 타임테이블":
    "Today's timetable",
  "{shortDate} 타임테이블":
    "Timetable for {shortDate}",
  "시간 범위":
    "Time range",
  "취소":
    "Cancel",
  "과목 없음":
    "No subject",
  "포모도로":
    "Pomodoro",
  "이 날짜에 기록된 시간이 없습니다.":
    "No time logged for this date.",
  "캘린더에 남긴 일정은 그대로입니다.":
    "Events already saved to the calendar stay as they are.",
  "기록을 고쳤습니다.{note}":
    "Updated the log.{note}",
  "공부 기록을 삭제했습니다.":
    "Deleted the study log.",
  "아직 기록이 없습니다.":
    "No logs yet.",
  "이 기기에 공부 계획":
    "Study plans still on this device:",
  "가 남아 있습니다. 계획은 이제 Tasks.md에서 관리합니다.":
    ". Plans are now managed in Tasks.md.",
  "공부 계획 {n}개를 Tasks.md의 '{section}' 섹션으로 옮길까요?\n\n· 과목 이름을 앞에 붙이고, 마감일이 있으면 📅로 넣습니다.\n· 섹션을 바꾸려면 위 할 일 입력의 '섹션'을 먼저 골라 주세요.\n· 보류·완료한 계획은 옮기지 않습니다(JSON 내보내기에는 남아 있습니다).":
    "Move {n} study {n:plan|plans} to the '{section}' section of Tasks.md?\n\n· The subject name is put at the front, and a due date is added with 📅.\n· To change the section, first pick a “Section” in the to-do input above.\n· Paused or completed plans aren't moved (they stay in the JSON export).",
  "볼트에 반영하지 못했습니다. 연결을 확인해 주세요 — 같은 항목이 들어갔을 수 있으니 Tasks.md를 먼저 확인해 주세요.":
    "Couldn't write to the vault. Please check the connection — the same items may have gone in, so check Tasks.md first.",
  "옮기기 실패: {v}":
    "Move failed: {v}",
  "공부 계획 {n}개를 Tasks.md로 옮겼습니다.":
    "Moved {n} study {n:plan|plans} to Tasks.md.",
  "'{name}'을 추가했습니다 — ⋯에서 하는 요일을 정하고 세트 입력·수면 자동 체크를 붙일 수 있습니다.":
    "Added '{name}' — you can pick its days and attach set logging and sleep auto-check from ⋯.",
  "수업":
    "Class",
  "고정":
    "Fixed",
  "버퍼":
    "Buffer",
  "브리지 응답 형식이 다릅니다 — {hint}":
    "The bridge response format is different — {hint}",
  "웹 앱 응답에 블록이 없습니다":
    "The web app response has no blocks",
  "주간 틀을 불러오지 못했습니다 — {routineErr}":
    "Couldn't load the weekly template — {routineErr}",
  "주간 틀 블록 {n}개를 불러왔습니다.":
    "Loaded {n} weekly-template {n:block|blocks}.",
  "고른 블록을 찾지 못했습니다 — 다시 골라 주세요.":
    "Couldn't find the picked block — please pick again.",
  "지난 시각으로는 옮길 수 없습니다.":
    "You can't move it to a time in the past.",
  "자정을 크게 넘깁니다 — 더 이른 시각을 고르세요.":
    "That goes too far past midnight — pick an earlier time.",
  "'{title}'을(를) {dayWhere}로 옮기면 다른 블록·일정과 {join}에서 겹칩니다. 그래도 옮길까요?":
    "Moving '{title}' to {dayWhere} overlaps other blocks or events at {join}. Move it anyway?",
  "'{title}'을(를) {dayWhere}로 옮겼습니다 — 수정 모드의 '원래 자리로'로 되돌립니다.":
    "Moved '{title}' to {dayWhere} — use “Back to original” in edit mode to undo.",
  "'{title}'을(를) 원래 자리로 돌렸습니다.":
    "Put '{title}' back in its original place.",
  "다음 · {trTaskText}":
    "Next · {trTaskText}",
  "Tasks.md에서 [-] ❌ 날짜 — 밀려서 뺌으로 바꿉니다":
    "In Tasks.md, changes it to [-] ❌ date — dropped because it slipped",
  "빼기":
    "Drop",
  "지금":
    "Now",
  "옮김 · 원래 {dayClock}":
    "Moved · originally {dayClock}",
  "옮겨 옴 · 원래 {dayWhere}":
    "Moved here · originally {dayWhere}",
  "감축 {min}분":
    "Trim {min} min",
  "건너뜀":
    "Skip",
  "했음":
    "Done",
  "했음 · 기록":
    "Done · logged",
  "옮김 → {dayWhere}":
    "Moved → {dayWhere}",
  "연기 → {shortDate} {v}":
    "Postponed → {shortDate} {v}",
  "오늘 안에 언제 해도 채워집니다":
    "It's filled whenever you do it today",
  "밀린 몫 · 남은 {n}분":
    "Overdue share · {n} min left",
  "기록 {fmtClock} / {fmtClock2}":
    "Logged {fmtClock} / {fmtClock2}",
  "끝: {done}":
    "Finished: {done}",
  "{shortDate}에서":
    "from {shortDate}",
  "옮겨 온 블록 없음 — 쉬거나 밀린 할 일을 한다":
    "No blocks moved here — rest or catch up on overdue to-dos",
  "마감 {label}":
    "Due {label}",
  "외 {n}개 — 할 일 카드에서":
    "and {n} more — see the to-do card",
  "여기로 {dayClock} (버퍼)":
    "Move here {dayClock} (buffer)",
  "고르기 취소":
    "Cancel pick",
  "이 블록을 옮길 블록으로 고른다":
    "Pick this block as the one to move",
  "고르기":
    "Pick",
  "원래 자리로":
    "Back to original",
  "되돌리기":
    "Undo",
  "시작":
    "Start",
  "타이머 없이 끝낸 블록을 했다고 표시한다":
    "Mark a block you finished without the timer as done",
  "오늘은 {min}분만 한다":
    "Do only {min} min today",
  "{n} 블록으로 옮긴다":
    "Move to the block at {n}",
  "연기 → {v}":
    "Postpone → {v}",
  "마감이 3일 안인 할 일이 붙어 있습니다":
    "A to-do due within 3 days is attached",
  "건너뜀 (마감 주의)":
    "Skip (deadline warning)",
  "오늘은 하지 않는다(할 일은 그대로)":
    "Don't do it today (the to-do stays as it is)",
  "건너뜀 (먼저 뺄 블록)":
    "Skip (block to drop first)",
  "여기로 {dayClock}":
    "Move here {dayClock}",
  "시각 지정":
    "Set time",
  "{fmtClock} 모자라 들어가지 않음":
    "Short by {fmtClock}, so it doesn't fit",
  "빈 시간 {fmtClock}":
    "Free time {fmtClock}",
  "(옮겨 옴)":
    "(moved here)",
  "공부 {n}":
    "Study {n}",
  "블록 수정":
    "Edit blocks",
  "— 옮길 블록의 '고르기'를 누르세요. 다른 요일로 옮기려면 고른 뒤 '주간'에서 요일을 바꿉니다.":
    "— Press “Pick” on the block to move. To move it to another day, pick it and then change the day in “Week”.",
  "수정 끝":
    "Done editing",
  "({dayWhere}, {fmtClock}) 고름 — 빈 시간의 '여기로'를 누르세요.":
    "({dayWhere}, {fmtClock}) picked — press “Move here” on a free slot.",
  "캘린더":
    "Calendar",
  "주간 계획":
    "Weekly plan",
  "내일 계획":
    "Tomorrow's plan",
  "오늘 계획":
    "Today's plan",
  "수정 중":
    "Editing",
  "주간 틀 갱신 {hm}":
    "Weekly template updated {hm}",
  "주간 틀 · 저장본":
    "Weekly template · saved copy",
  "(마지막으로 읽은 틀을 보여 줍니다)":
    "(showing the last template that was read)",
  "주간 틀을 불러오지 못했습니다 — {routineErr}{opt}":
    "Couldn't load the weekly template — {routineErr}{opt}",
  "{end}까지":
    "until {end}",
  "주간 틀 기간({v})이 끝났습니다 — 주간-틀.md를 새 국면에 맞게 고칠 때입니다.":
    "The weekly template's period ({v}) is over — time to update weekly-template.md for the new phase.",
  "{line}행":
    "line {line}",
  "주간-틀.md에서 읽지 못한 줄 {n}개: {join}":
    "{n} {n:line|lines} in weekly-template.md couldn't be read: {join}",
  "주간 틀이 없습니다.":
    "There's no weekly template.",
  "주간 틀 불러오는 중…":
    "Loading weekly template…",
  "종일 · {title}":
    "All day · {title}",
  "이 요일에는 주간 틀에 블록이 없습니다.":
    "No blocks in the weekly template for this day.",
  "다음 · {dayClock}부터":
    "Next · from {dayClock}",
  "{opt} 첫 블록 · {dayClock}":
    "{opt} first block · {dayClock}",
  "오늘 몫":
    "Today's share",
  "내일 몫":
    "Tomorrow's share",
  "그날 몫":
    "That day's share",
  "오늘 몫 {pct}%":
    "Today's share {pct}%",
  "— 감축 {min}분":
    "— trim {min} min",
  "할 일: {trTaskText}":
    "To-do: {trTaskText}",
  "오늘 남은 블록이 없습니다":
    "No blocks left today",
  "{title} {n}분":
    "{title} {n} min",
  "밀린 몫 {n}개 · {join} — 오늘 안에 하면 채워집니다":
    "Overdue share {n} · {join} — filled if you do it today",
  "이번 주 공부 블록":
    "Study blocks this week",
  "· 감축 {min}":
    "· trimmed {min}",
  "· 건너뜀 {skip}":
    "· skipped {skip}",
  "· 연기 {move}":
    "· postponed {move}",
  "함{opt}{opt2}{opt3}":
    "done{opt}{opt2}{opt3}",
  "이미 기록 중입니다 — 시간 추적 카드에서 끝낸 뒤 시작하세요.":
    "You're already logging — finish it in the time tracker card first, then start.",
  "'{title}' 기록을 시작했습니다.":
    "Started logging '{title}'.",
  "'{trTaskText}'을(를) 빼까요? Tasks.md에 [-] ❌ 오늘 — 밀려서 뺌으로 남습니다.":
    "Drop '{trTaskText}'? In Tasks.md it stays as [-] ❌ today — dropped because it slipped.",
  "뺐습니다 — 옵시디언에서 Pull하면 보입니다.":
    "Dropped — pull in Obsidian to see it.",
  "{hint} — '빼기'를 쓰려면 필요합니다.":
    "{hint} — needed to use “Drop”.",
  "빼지 못했습니다: {v}":
    "Couldn't drop it: {v}",
  "'{title}' 오늘은 {min}분만 합니다 — 되돌리기로 원래대로":
    "'{title}' — only {min} min today; use Undo to restore",
  "'{title}' 했음으로 표시했습니다.":
    "Marked '{title}' as done.",
  "이 블록에 마감이 가까운 할 일이 있습니다: {join} — 그래도 건너뛸까요? 버퍼로 연기하는 편이 안전합니다.":
    "This block has a to-do with a close deadline: {join} — skip it anyway? Postponing to a buffer is safer.",
  "'{title}' 오늘은 건너뜁니다(할 일은 그대로) — 되돌리기로 원래대로":
    "'{title}' skipped today (the to-do stays) — use Undo to restore",
  "7일 안에 버퍼 블록이 없습니다 — 주간-틀.md에 '버퍼' 블록을 넣으세요.":
    "There's no buffer block within 7 days — add a “Buffer” block to weekly-template.md.",
  "'{title}'을(를) {shortDate} {v} {dayClock}로 연기했습니다.":
    "Postponed '{title}' to {shortDate} {v} {dayClock}.",
  "({dayClock}~{dayClock2} 사이)":
    "(between {dayClock} and {dayClock2})",
  "'{title}'을(를) {shortDate} {v} 몇 시로 옮길까요?{range}":
    "What time on {shortDate} {v} should '{title}' move to?{range}",
  "블록 옮기기":
    "Move block",
  "예: 20:30":
    "e.g. 20:30",
  "옮기기":
    "Move",
  "시각 형식이 올바르지 않습니다. 예: 20:30":
    "The time format is invalid. e.g. 20:30",
  "이 빈 시간 안의 시각이 아닙니다{range}.":
    "That time isn't within this free slot{range}.",
  "블록 수정 모드 — 옮길 블록의 '고르기'를 누르세요.":
    "Block edit mode — press “Pick” on the block to move.",
  "{name} 메뉴":
    "{name} menu",
  "세트 입력 떼기":
    "Detach set logging",
  "세트 입력 붙이기":
    "Attach set logging",
  "'{name}'에서 옮겨 옵니다":
    "Moves here from '{name}'",
  "운동처럼 세트를 적는 습관":
    "A habit that records sets, like a workout",
  "수면 자동 체크 끄기":
    "Turn off sleep auto-check",
  "수면으로 자동 체크":
    "Auto-check from sleep",
  "목표 시각 전에 자면 체크":
    "Check it if you go to bed before the target time",
  "이름 바꾸기":
    "Rename",
  "누르면 펼치거나 접습니다":
    "Tap to expand or collapse",
  "체크됨":
    "Checked",
  "체크 안 됨":
    "Not checked",
  "체크 풀기":
    "Uncheck",
  "체크":
    "Check",
  "30일 중":
    "Last 30 days:",
  "· 연속 {cur}일":
    "· streak {cur} days",
  "일{opt} · 최장 {best}일":
    " {n:day|days}{opt} · best {best} {best:day|days}",
  "습관 메뉴":
    "Habit menu",
  "세트 입력 {opt}":
    "Set log {opt}",
  "아직 적은 세트 없음":
    "No sets logged yet",
  "수면 기록에서 자동 — 취침 {bt} 이전이면 체크":
    "Auto from sleep log — checked if bedtime is before {bt}",
  "목표 취침 시각을 '습관 관리'에서 정하면 수면 기록으로 자동 체크합니다":
    "Set a target bedtime under “Habit settings” to auto-check from the sleep log",
  "무엇을 했나요 (선택)":
    "What did you do? (optional)",
  "{name} — 한 것":
    "{name} — what you did",
  "아래 '습관 관리'에서 기록할 습관을 추가해 보세요. 최근 30일이 한눈에 보입니다.":
    "Add a habit to track under “Habit settings” below. The last 30 days are visible at a glance.",
  "세트 입력 연결도 풀립니다(세트 기록은 남습니다).":
    "The set-logging link is removed too (set records stay).",
  "수면 자동 체크 연결도 풀립니다.":
    "The sleep auto-check link is removed too.",
  "'{name}' 습관과 그동안의 기록을 모두 삭제할까요?{extra}":
    "Delete the habit '{name}' and all its records?{extra}",
  "새 이름":
    "New name",
  "습관 이름 바꾸기":
    "Rename habit",
  "바꾸기":
    "Rename",
  "이름을 바꿨습니다.":
    "Renamed.",
  "'{name}'에 세트 입력을 붙였습니다 — 종목을 추가하세요.":
    "Attached set logging to '{name}' — add some exercises.",
  "'{name}'에 세트 입력을 붙였습니다.":
    "Attached set logging to '{name}'.",
  "'{name}'에서 세트 입력을 뗄까요? 종목과 세트 기록은 남고, 다른 습관에 다시 붙일 수 있습니다.":
    "Detach set logging from '{name}'? Exercises and set records stay, and you can attach it to another habit again.",
  "세트 입력을 뗐습니다.":
    "Detached set logging.",
  "'{name}'을 수면 기록으로 자동 체크합니다.":
    "'{name}' will now be auto-checked from the sleep log.",
  "목표 취침 시각을 정하면 그 전에 잔 날을 체크합니다.":
    "Days you went to bed before the target will be checked once you set a target bedtime.",
  "'{name}'의 수면 자동 체크를 끌까요? 이미 체크된 날은 그대로 둡니다.":
    "Turn off sleep auto-check for '{name}'? Days already checked stay as they are.",
  "수면 자동 체크를 껐습니다.":
    "Turned off sleep auto-check.",
  "고친 취침 시각에 맞춰 '{name}' 자동 체크를 풀었습니다.":
    "Removed the auto-check on '{name}' to match the corrected bedtime.",
  "수면 기록으로 '{name}'을 체크했습니다.":
    "Checked '{name}' from the sleep log.",
  "최근 30일 수면 기록으로 {n}일을 체크했습니다.":
    "Checked {n} {n:day|days} from the last 30 days of sleep logs.",
  "종목이 없습니다. 아래 '종목 관리'에서 먼저 추가하세요.":
    "No exercises. Add one under “Manage exercises” below first.",
  "목표 {sets}×{target}{unit}":
    "Target {sets}×{target}{unit}",
  "지난번 {shortDate}":
    "Last time {shortDate}",
  "(측정)":
    "(test)",
  "숫자와 / 만 적어 주세요":
    "Only digits and / please",
  "합 {woSum}{unit}":
    "Total {woSum}{unit}",
  "두 번 연속 채움 — 올릴 때":
    "Hit twice in a row — time to increase",
  "목표 채움":
    "Target hit",
  "목표 미달":
    "Below target",
  "세트별 초":
    "Seconds per set",
  "세트별 횟수":
    "Reps per set",
  "예: 10/10/8":
    "e.g. 10/10/8",
  "{name} 세트 기록":
    "{name} set log",
  "목표 없음 · {unit}":
    "No target · {unit}",
  "위로":
    "Move up",
  "목표 고치기":
    "Edit target",
  "습관 '{name}'도 체크했습니다.":
    "Habit '{name}' checked too.",
  "'{name}' 종목을 목록에서 뺄까요? 지난 기록은 남습니다(다시 추가해도 이어지지는 않습니다).":
    "Remove the exercise '{name}' from the list? Past records stay (they won't continue if you add it again).",
  "펼치기":
    "Expand",
  "접기":
    "Collapse",
  "공부시간 기록":
    "Study time logged",
  "{fmtClock} 기록됨":
    "{fmtClock} logged",
  "아직 없음":
    "Nothing yet",
  "하루 회고 한 줄":
    "One-line daily reflection",
  "{n}자 작성":
    "{n} chars written",
  "비어 있음":
    "Empty",
  "내일 할 일 3~5개":
    "3–5 to-dos for tomorrow",
  "내일 {tomorrow}개":
    "{tomorrow} for tomorrow",
  "갈무리 두 줄":
    "Two-line wrap-up",
  "남길 곳 · {v}":
    "Keep it in · {v}",
  "'다음엔'이 비어 있음":
    "“Next time” is empty",
  "오늘 닫힘":
    "Closed for today",
  "남은 단계 {n}개":
    "{n} {n:step|steps} left",
  "하러 가기":
    "Go",
  "이번 주 공부 기록이 쌓이면 요일별 공부 시간이 여기에 막대로 그려집니다.":
    "Once this week's study logs build up, study time per day is drawn here as bars.",
  "시간 추적에서 기록을 시작해 보세요.":
    "Start a log in the time tracker.",
  "주간 틀을 읽으면 보입니다":
    "Shown once the weekly template is read",
  "· 오늘 남은 블록 포함":
    "· includes the blocks left today",
  "{n}일{opt}":
    "{n} {n:day|days}{opt}",
  "이번 주 계획 블록 없음":
    "No planned blocks this week",
  "평균 {dayClock}":
    "avg {dayClock}",
  "계획 첫 블록 평균 {dayClock}":
    "Planned first block avg {dayClock}",
  "거의 계획대로":
    "almost as planned",
  "늦음":
    "late",
  "일찍":
    "early",
  "하루 닫기 {done}/{all}":
    "Close the day {done}/{all}",
  "남은 것 · {steps}":
    "Left · {steps}",
  "{line}이 지났어요 · 지금 자는 게 내일에 가장 좋아요":
    "It's past {line} · going to bed now is the best thing for tomorrow",
  "{line}까지 {left} 남음":
    "{left} left until {line}",
  "잘 준비를 할 시간이에요":
    "Time to get ready for bed",
  "{line} 넘어 잔 다음 날은 평균 {late}, 그 전에 잔 날은 {ok} 공부했어요 (최근 {n}밤)":
    "After going to bed past {line} you studied {late} on average the next day, otherwise {ok} (last {n} nights)",
  "지금 자면 {h}시간 자고 {wake}에 일어나요":
    "Go to bed now and you'll get {h} hours and wake at {wake}",
  "오늘 밤은 닫기":
    "Hide for tonight",
  "· {opt} ({n}일 비교)":
    "· {opt} (compared over {n} days)",
  "· 기록 없는 날 {noRec}":
    "· days without a log {noRec}",
  "(내용 없음)":
    "(no content)",
  "'남길 곳'을 고른 갈무리가 여기에 모입니다.":
    "Wrap-ups with “Keep it in” chosen are collected here.",
  "상한 {fmtClock} 초과":
    "{fmtClock} over the cap",
  "남은 여유 {fmtClock}":
    "{fmtClock} to spare",
  "설정에서 웹 앱 URL을 입력해 주세요.":
    "Enter the web app URL in Settings.",
  "요청 실패":
    "Request failed",
  "웹 앱에 연결하지 못했습니다 — {error}":
    "Couldn't reach the web app — {error}",
  "캘린더 오류: {v}":
    "Calendar error: {v}",
  "연결됨 · {hm}":
    "Connected · {hm}",
  "연결됨":
    "Connected",
  "인증 실패":
    "Authentication failed",
  "구글 인증이 취소되었거나 실패했습니다.":
    "Google authentication was cancelled or failed.",
  "설정에서 클라이언트 ID를 먼저 입력해 주세요.":
    "Enter the client ID in Settings first.",
  "캘린더 요청 실패 ({status})":
    "Calendar request failed ({status})",
  "제목 없음":
    "Untitled",
  "오늘 일정":
    "Today's events",
  "내일 일정":
    "Tomorrow's events",
  "이번 주 남은 일정":
    "Rest of this week's events",
  "앞으로 7일 일정":
    "Events in the next 7 days",
  "연결 실패 · {hm} 기준":
    "Connection failed · as of {hm}",
  "{n}건 · 갱신 {hm}":
    "{n} items · updated {hm}",
  "캘린더 일정을 불러오지 못했습니다.":
    "Couldn't load calendar events.",
  "이번 주 남은":
    "the rest of this week",
  "앞으로 7일간":
    "the next 7 days",
  "{v} 캘린더 일정이 없습니다.":
    "No calendar events for {v}.",
  "30일 안의 시험·마감이 없습니다.":
    "No exams or deadlines within 30 days.",
  "앞으로 7일 일정과 30일 안의 시험·마감이 없습니다.":
    "No events in the next 7 days and no exams or deadlines within 30 days.",
  "할 일에 있음":
    "Already in to-dos",
  "할 일로 가져오기":
    "Import as to-do",
  "이미 가져온 일정입니다.":
    "That event has already been imported.",
  "{shortDate}{opt}로 가져왔습니다.":
    "Imported for {shortDate}{opt}.",
  "설정에서 캘린더 연동을 켜 주세요.":
    "Turn on calendar sync in Settings.",
  "캘린더 일정을 수정했습니다.":
    "Updated the calendar event.",
  "캘린더에 등록했습니다.":
    "Added to the calendar.",
  "보낼 할 일이 없습니다.":
    "There are no to-dos to send.",
  "{n}개를 캘린더로 보냈습니다.":
    "Sent {n} {n:to-do|to-dos} to the calendar.",
  "연동 방식을 먼저 선택해 주세요.":
    "Pick a sync method first.",
  "웹 앱 URL을 입력해 주세요.":
    "Enter the web app URL.",
  "확인 중…":
    "Checking…",
  "클라이언트 ID를 입력해 주세요.":
    "Enter the client ID.",
  "내보낼 일정이 없습니다.":
    "There are no events to export.",
  "구글 캘린더에서 '가져오기'로 불러오세요.":
    "Import it in Google Calendar with “Import”.",
  "연결 안 됨":
    "Not connected",
  "등록된 일정이 없습니다.":
    "No deadlines registered.",
  "이름과 날짜를 모두 입력하세요.":
    "Enter both a name and a date.",
  "시스템":
    "System",
  "밝게":
    "Light",
  "어둡게":
    "Dark",
  "테마: {v}":
    "Theme: {v}",
  "누르면 '{v}'로 바뀝니다":
    "Tap to switch to '{v}'",
  "테마 {v}, 누르면 {v2}로 바꿈":
    "Theme {v}, tap to switch to {v2}",
  "데이터를 불러왔습니다.":
    "Data imported.",
  "불러오기 실패: 대시보드에서 내보낸 JSON 파일인지 확인해 주세요.":
    "Import failed: check that it's a JSON file exported from the dashboard.",
  "되돌렸습니다.":
    "Undone.",
  "시험·제출처럼 날짜가 정해진 마감이면 체크 — Tasks.md에 #deadline을 붙이고, 달력 빨간 점과 머리말 D-day에 나타납니다":
    "Check this for fixed-date deadlines like exams or submissions — adds #deadline in Tasks.md and shows up as a red dot on the calendar and in the D-day in the header",
  "시험·제출처럼 날짜가 정해진 마감이면 체크 — 달력 빨간 점과 머리말 D-day에 나타납니다":
    "Check this for fixed-date deadlines like exams or submissions — shows up as a red dot on the calendar and in the D-day in the header",
  "(익명)":
    "(anonymous)",
  "어제까지 남은 할 일 {carried}개를 오늘로 옮겼습니다.":
    "Moved {carried} unfinished to-dos from yesterday to today.",
  "연결 대기 중":
    "Waiting to connect",
  "개인 학습과 하루 계획을 관리하는 Daily Dashboard":
    "A personal dashboard for studying and planning your day",
  "밝기 전환":
    "Toggle brightness",
  "설정":
    "Settings",
  "오늘 공부":
    "Study today",
  "오늘 10분 단위 공부 기록":
    "Study log for today in 10-minute cells",
  "기록":
    "Log",
  "기록 중":
    "Logging",
  "계획한 공부 블록":
    "Planned study block",
  "오늘 요약":
    "Today's summary",
  "하루 닫기":
    "Close the day",
  "볼 날짜":
    "Day to view",
  "주간":
    "Week",
  "새로고침":
    "Refresh",
  "요일 고르기":
    "Choose a day",
  "버튼 설명":
    "Button guide",
  "<b>몫</b> — 블록은 그 시각에 할 일이 아니라 오늘 할 과목·분량이다. 같은 과목을 오늘 언제 기록하든 그 블록이 채워지고, 목표의 절반을 넘기면 '했음 · 기록'이 된다":
    "<b>Share</b> — a block is the subject and amount to study today, not a task at a fixed time. Logging that subject at any time today fills the block, and passing half the target marks it “Done · logged”.",
  "몫":
    "Share",
  "<b>밀린 몫</b> — 끝 시각이 지났는데 아직 못 채운 블록. 실패가 아니라 오늘 안에 남은 일이다":
    "<b>Overdue share</b> — a block whose end time has passed without being filled. It's not a failure, just work still left for today.",
  "밀린 몫":
    "Overdue share",
  "<b>시작</b> — 이 블록의 과목으로 시간 추적을 시작한다(끝 시각이 지나도 된다). 버튼은 지금 블록에만 보이고, 다른 블록은 이름 줄 끝의 ⋯를 누르면 시작·감축·연기·건너뜀이 펼쳐진다":
    "<b>Start</b> — starts the time tracker with this block's subject (it works even after the end time). Buttons show only on the current block; on other blocks tap ⋯ at the end of the name line to open Start, Trim, Postpone and Skip.",
  "<b>주간</b> — 오늘부터 7일의 블록을 08:00~24:00 시간표로 본다(폰은 요일 탭). 빈 시간도 '빈 시간'으로 보인다":
    "<b>Week</b> — shows the next 7 days of blocks as a 08:00–24:00 timetable (day tabs on a phone). Free time shows up as “Free time” too.",
  "<b>체크 칸(했음)</b> — 블록 왼쪽 칸을 누르면 타이머 없이 끝낸 블록을 했다고 표시한다. 다시 누르면 되돌린다. 기록으로 채운 블록은 초록 ✓":
    "<b>Check box (done)</b> — tap the box on the left of a block to mark it done without the timer. Tap again to undo. Blocks filled by tracked time show a green ✓.",
  "<b>감축 N분</b> — 오늘은 N분만 한다":
    "<b>Trim N min</b> — do only N minutes today.",
  "감축 N분":
    "Trim N min",
  "<b>연기 → 요일</b> — 7일 안의 다음 버퍼 블록으로 옮긴다":
    "<b>Postpone → day</b> — moves it to the next buffer block within 7 days.",
  "연기 → 요일":
    "Postpone → day",
  "<b>건너뜀</b> — 오늘만 하지 않는다(Tasks.md 할 일은 그대로)":
    "<b>Skip</b> — skip it today only (the Tasks.md to-do stays as it is).",
  "<b>되돌리기</b> — 위 표시를 지우고 원래대로":
    "<b>Undo</b> — clears the mark above and returns to the original.",
  "<b>빼기</b>(할 일 옆) — Tasks.md에서 그 할 일을 '밀려서 뺌'으로 바꾼다":
    "<b>Drop</b> (next to a to-do) — changes that to-do in Tasks.md to “dropped because it slipped”.",
  "닫음":
    "closed",
  "하루를 닫는 순서입니다. 네 칸이 모두 채워지면 오늘은 끝난 것으로 봅니다.":
    "This is the order for closing the day. When all four boxes are filled, today counts as finished.",
  "달력":
    "Calendar",
  "날짜를 누르면 그 날의 내용이 아래에 표시됩니다":
    "Tap a date to see its contents below",
  "이전 달":
    "Previous month",
  "다음 달":
    "Next month",
  "일":
    "Sun",
  "월":
    "Mon",
  "화":
    "Tue",
  "수":
    "Wed",
  "목":
    "Thu",
  "금":
    "Fri",
  "토":
    "Sat",
  "구글 일정":
    "Google events",
  "시험·마감":
    "Exams · deadlines",
  "주간 리뷰":
    "Weekly review",
  "이번 주 (일~토)":
    "This week (Sun–Sat)",
  "이번 주 공부시간":
    "Study time this week",
  "할 일 완료율 · 오늘까지":
    "To-do completion · up to today",
  "습관 달성률 · 오늘까지":
    "Habit completion · up to today",
  "이번 주 평균 수면":
    "Average sleep this week",
  "주간 시간 상한":
    "Weekly time cap",
  "실적":
    "Actual",
  "상한":
    "Cap",
  "계획 대비 · 일요일~오늘":
    "Against plan · Sunday to today",
  "공부 시간":
    "Study time",
  "첫 기록 시각":
    "First log time",
  "이번 주 갈무리":
    "This week's wrap-ups",
  "그래프에 표시할 지표":
    "Metrics to show in the chart",
  "표로 보기":
    "View as table",
  "끝낸 이정표":
    "Finished milestones",
  "열린 이정표":
    "Open milestones",
  "세로로 쌓인 점은 날짜가 가까워 비켜 놓은 것입니다(높이는 의미 없음)":
    "Dots stacked vertically were nudged apart because their dates are close (the height has no meaning).",
  "할 일을 입력하고 Enter":
    "Type a to-do and press Enter",
  "편집 닫기":
    "Close editor",
  "이 할 일을 하지 않기로 함([-] ❌ 오늘)":
    "Mark this to-do as not doing ([-] ❌ today)",
  "자주 쓰는 위치":
    "Frequent places",
  "우선순위":
    "Priority",
  "보통":
    "Normal",
  "높음":
    "High",
  "Tasks.md의 ## 섹션":
    "Section (## in Tasks.md)",
  "Tasks.md의 ### 과목·주제 — 고르지 않으면 섹션 바로 아래":
    "Subject / topic (### in Tasks.md) — if none is picked, it goes right under the section",
  "과목·주제":
    "Subject / topic",
  "주제 없음":
    "No topic",
  "새 주제 이름":
    "New topic name",
  "새 과목·주제 이름":
    "New subject / topic name",
  "마감일을 내일로 설정":
    "Set the due date to tomorrow",
  "우선순위·시각·마감 열기":
    "Open priority, time and deadline",
  "상세":
    "Details",
  "시간을 넣으면 할 일이 아니라 구글 캘린더 일정으로 등록합니다":
    "If you set a time, it's registered as a Google Calendar event instead of a to-do",
  "시각":
    "Time",
  "오늘 일정 · Google Calendar":
    "Today's events · Google Calendar",
  "할 일·마감 · Tasks.md":
    "To-dos · deadlines · Tasks.md",
  "완료·취소":
    "Done · cancelled",
  "Tasks.md로 옮기기":
    "Move to Tasks.md",
  "대시보드 할 일":
    "Dashboard to-dos",
  "남은 항목을 Tasks.md로 옮기고 이 목록에서 지웁니다":
    "Moves the remaining items to Tasks.md and removes them from this list",
  "완료한 할 일":
    "Completed to-dos",
  "오늘 00:00":
    "Today 00:00",
  "기록 방식":
    "Logging mode",
  "Tasks.md에서 고르기":
    "Pick from Tasks.md",
  "Tasks.md 과목·주제에서 고르기":
    "Pick from Tasks.md subjects / topics",
  "Tasks.md 미완료 항목에서 고르기":
    "Pick from open Tasks.md items",
  "할 일 (직접 입력 가능)":
    "To-do (type or pick)",
  "최근에 한 공부":
    "Recent study",
  "끝내기":
    "Stop",
  "버리기":
    "Discard",
  "지난 시간 직접 적기":
    "Log past time manually",
  "예: 15:55-19:00":
    "e.g. 15:55-19:00",
  "위 과목·할 일 칸의 값으로 남습니다. 날짜를 바꾸면 오른쪽 타임테이블도 그 날로 바뀝니다.":
    "It's saved with the values in the subject and to-do fields above. If you change the date, the timetable on the right switches to that day too.",
  "오늘 · 과목별":
    "Today · by subject",
  "습관 기록":
    "Habit log",
  "+ 습관":
    "+ Habit",
  "새 습관 이름 (예: 기상 7시)":
    "New habit name (e.g. Wake at 7)",
  "새 습관 이름":
    "New habit name",
  "기록한 종목":
    "Logged exercises",
  "이날은 세트마다 최대치를 잰 날":
    "A day when you measured your max for every set",
  "기준 측정":
    "Baseline test",
  "메모 (예: 루틴 A, 컨디션)":
    "Note (e.g. Routine A, how I feel)",
  "운동 메모":
    "Workout note",
  "종목 관리":
    "Manage exercises",
  "종목 이름":
    "Exercise name",
  "단위":
    "Unit",
  "회":
    "reps",
  "초":
    "sec",
  "세트":
    "Sets",
  "세트 수":
    "Number of sets",
  "세트당 목표":
    "Target per set",
  "세트는 <b>/</b>로 나눠 적습니다(예: <b>12/12/10</b>). 보조를 받은 세트는 앞에 <b>N</b>을 붙입니다(예: <b>N3</b> — 목표 채움으로 세지 않음). 목표를 비우면 '올릴 때' 신호를 보지 않습니다(최대−1처럼 매번 바뀌는 종목).":
    "Separate sets with <b>/</b> (e.g. <b>12/12/10</b>). Put <b>N</b> before a set done with assistance (e.g. <b>N3</b> — not counted as hitting the target). If you leave the target empty, the “time to increase” signal isn't shown (for exercises that change every time, like max − 1).",
  "습관 설정 · 사용법":
    "Habit settings · How to use",
  "수면 자동 체크의 목표 취침":
    "Target bedtime for sleep auto-check",
  "목표 취침 시각":
    "Target bedtime",
  "습관마다 오른쪽 <b>⋯</b>에서 세트 입력 붙이기·수면 자동 체크·이름 바꾸기·삭제를 합니다. 세트 입력과 수면 자동 체크는 각각 습관 하나에만 붙습니다.":
    "Use <b>⋯</b> on the right of each habit to attach set logging, attach sleep auto-check, rename or delete it. Set logging and sleep auto-check can each be attached to only one habit.",
  "체크 칸을 누르거나 '한 것'을 적으면 그날 습관이 체크됩니다. '한 것'은 비워 둬도 됩니다. 세트를 적으면 연결한 습관이 체크되고, 수면 연동 습관은 그날 밤 취침이 목표 시각 이전이면 취침 시각을 다 적었을 때 체크됩니다. 나중에 취침을 더 늦게 고치거나 지우면 자동으로 켜진 체크만 풀리고, 손으로 누른 체크는 그대로 둡니다.":
    "Tap the check box or write what you did, and the habit is checked for that day. “What you did” can stay empty. When you log sets, the linked habit gets checked, and a sleep-linked habit is checked once you finish entering a bedtime before the target time. If you later change that bedtime to a later one or clear it, only the automatic check is removed; checks you made by hand stay. Setting a target bedtime under “Habit settings” turns on the sleep auto-check.",
  "지금 취침":
    "Bedtime now",
  "지금 기상":
    "Wake up now",
  "최근 7일 평균":
    "7-day average",
  "저녁에 잠들었다면 그날 칸에, 자정을 넘겨 잠들었다면 다음날 칸에 취침 시각을 적으면 됩니다. 어느 쪽이든 그날 기상 시각과 짝지어 계산합니다.":
    "If you fell asleep in the evening, enter the bedtime on that day's row. If you fell asleep after midnight, enter it on the next day's row. Either way it's paired with that day's wake time.",
  "오늘로":
    "To today",
  "오늘 갈무리":
    "Today's wrap-up",
  "어긋난 것":
    "What went off-plan",
  "오늘 계획과 달랐던 것, 잘못한 것 하나":
    "One thing that differed from today's plan or went wrong",
  "다음엔":
    "Next time",
  "다음에 같은 상황이면 이렇게 하겠다":
    "What I'll do if the same thing happens again",
  "남길 곳":
    "Keep it in",
  "오늘 어땠나요? 무엇이 잘 됐고, 무엇이 막혔고, 내일은 무엇을 다르게 할지 적어보세요.":
    "How was today? Write what went well, what got in the way, and what you'll do differently tomorrow.",
  "다가오는 일정·마감":
    "Upcoming events · deadlines",
  "구글 캘린더 연동이 꺼져 있어 시험·마감만 보입니다. 켜면 앞으로 7일 일정도 함께 나옵니다.":
    "Google Calendar sync is off, so only exams and deadlines are shown. Turn it on to see the next 7 days of events too.",
  "설정에서 켜기":
    "Turn on in settings",
  "앞으로 7일 일정과 30일 안의 시험·마감이 날짜순으로 나옵니다.":
    "The next 7 days of events and the next 30 days of exams and deadlines appear here in date order.",
  "공부할 항목 고르기":
    "Pick what to study",
  "닫기":
    "Close",
  "검색 (과목·할 일)":
    "Search (subject · to-do)",
  "검색":
    "Search",
  "저장하고 닫기":
    "Save and close",
  "화면":
    "Display",
  "언어 · Language":
    "언어 · Language",
  "테마":
    "Theme",
  "시스템 설정":
    "System",
  "밝은 모드":
    "Light",
  "어두운 모드":
    "Dark",
  "시스템 설정을 선택하면 기기의 다크 모드 설정을 따라갑니다.":
    "With “System”, the theme follows your device's dark mode setting.",
  "주간 공부시간 상한 (시간)":
    "Weekly study cap (hours)",
  "주간 리뷰의 게이지 기준입니다. 이번 주 공부시간이 이 값을 넘으면 빨간색으로 바뀝니다. 학기 중 6과목 기준 25시간 안팎이 지킬 수 있는 상한입니다.":
    "This is the reference for the gauge in the weekly review. It turns red when this week's study time goes over the value. About 25 hours with 6 subjects in a semester is a cap you can stick to.",
  "포모도로 (분)":
    "Pomodoro (min)",
  "집중":
    "Focus",
  "긴 휴식":
    "Long break",
  "긴 휴식 간격(회)":
    "Long break every (rounds)",
  "시간 추적에서 '포모도로'를 고르면 집중 구간마다 기록이 남고, 끝날 때 소리·진동으로 알립니다.":
    "If you pick “Pomodoro” in the time tracker, each focus round is saved as a log, and you're notified with a sound or vibration when it ends.",
  "시험·마감 D-day":
    "Exams · deadlines D-day",
  "시험·마감 추가":
    "Add exam / deadline",
  "이름 (예: 기말고사)":
    "Name (e.g. Final exam)",
  "생활":
    "Life",
  "목표 수면시간 (시간)":
    "Target sleep (hours)",
  "이보다 짧게 잔 날은 수면 기록에서 다른 색으로 표시됩니다.":
    "Nights shorter than this are shown in a different color in the sleep log.",
  "캘린더·동기화":
    "Calendar · sync",
  "캘린더 연동 방식":
    "Calendar sync method",
  "간편 연동 · Apps Script (콘솔 불필요)":
    "Simple · Apps Script (no console needed)",
  "직접 연동 · OAuth 클라이언트 ID":
    "Direct · OAuth client ID",
  "사용 안 함":
    "Off",
  "웹 앱 URL":
    "Web app URL",
  "토큰":
    "Token",
  "스크립트에 적어둔 비밀 문자열":
    "The secret string you set in the script",
  "URL을 아는 사람의 접근을 막는 열쇠입니다. 짐작하기 어려운 긴 문자열로 정하고, 어디에도 공유하지 마세요.":
    "A key that keeps people who know the URL out. Use a long string that's hard to guess, and don't share it anywhere.",
  "구글 OAuth 클라이언트 ID":
    "Google OAuth client ID",
  "연결 상태":
    "Connection status",
  "저장하고 연결 확인":
    "Save and check connection",
  "공부 기록도 캘린더에 남기기":
    "Also save study logs to the calendar",
  "시간 추적에서 기록을 끝낼 때마다 그 시간이 캘린더 일정으로도 남습니다.":
    "Every time you stop a log in the time tracker, that time is also saved as a calendar event.",
  "대시보드 할 일 보내기":
    "Send dashboard to-dos",
  "할 일을 캘린더로 보내기":
    "Send to-dos to the calendar",
  "날짜가 있고 아직 캘린더에 없는 '대시보드 할 일'을 한꺼번에 일정으로 등록합니다.":
    "Registers all “dashboard to-dos” that have a date and aren't on the calendar yet as events.",
  "시간을 넣은 할 일의 일정 길이 (분)":
    "Event length for to-dos with a time (min)",
  "기기 간 동기화":
    "Sync across devices",
  "지금 동기화":
    "Sync now",
  "위 캘린더 연동(간편 연동 · Apps Script)을 설정해 두면, 데이터 전체가 그 웹 앱을 통해 자동으로 저장되고 다른 기기와 동기화됩니다. 새 기기에서는 같은 웹 앱 URL과 토큰만 입력하면 최신 데이터를 받아옵니다.":
    "Once you set up the calendar sync above (Simple · Apps Script), all your data is saved automatically through that web app and synced with your other devices. On a new device, just enter the same web app URL and token to get the latest data.",
  "연동 설정 방법":
    "Setup guide",
  "<b>방법 A · 간편 연동 (Apps Script · 권장)</b><br>구글 클라우드 콘솔이 필요 없습니다. 저장소의 <code>bridge/google-calendar-bridge.gs</code> 파일을 사용합니다(요구 버전 v19).":
    "<b>Method A · Simple (Apps Script · recommended)</b><br>No Google Cloud console needed. Use the <code>bridge/google-calendar-bridge.gs</code> file from the repository (requires v19).",
  "<code>script.google.com</code>에 접속해 <b>새 프로젝트</b>를 만듭니다.":
    "Go to <code>script.google.com</code> and create a <b>New project</b>.",
  "기본 코드를 모두 지우고 브리지 코드를 붙여넣습니다.":
    "Delete the default code and paste in the bridge code.",
  "<b>프로젝트 설정 → 스크립트 속성</b>에 <code>TOKEN</code>을 추가하고 본인만 아는 긴 문자열을 값으로 넣습니다. 코드 안에 적지 않습니다.":
    "Under <b>Project settings → Script properties</b>, add <code>TOKEN</code> and set a long string only you know as its value. Don't write it in the code.",
  "함수 목록에서 <code>setup</code>을 골라 실행하고 권한을 승인합니다.":
    "From the function list, pick <code>setup</code>, run it and approve the permissions.",
  "<b>배포 → 새 배포 → 웹 앱</b>, <b>실행: 나</b> / <b>액세스 권한: 모든 사용자</b>로 배포합니다.":
    "Deploy as <b>Deploy → New deployment → Web app</b>, with <b>Execute as: Me</b> and <b>Who has access: Anyone</b>.",
  "발급된 <code>/exec</code> URL과 토큰을 이 대시보드 설정에 입력합니다.":
    "Enter the issued <code>/exec</code> URL and the token in this dashboard's settings.",
  "<b>참고</b> — 이 웹 앱은 캘린더뿐 아니라 대시보드 데이터 전체를 저장해 다른 기기와 동기화하는 데도 함께 쓰입니다(구글 드라이브에 파일 하나로 저장됩니다). 브리지 코드를 새 버전으로 바꿨다면 <code>setup</code>을 한 번 더 실행해 드라이브 접근 권한을 승인한 뒤 <b>배포 → 배포 관리 → 새 버전으로 배포</b>까지 마쳐야 반영됩니다.":
    "<b>Note</b> — this web app is used not only for the calendar but also to save all dashboard data and sync it with other devices (it's stored as one file in Google Drive). If you've changed the bridge code to a new version, run <code>setup</code> once more to approve Drive access, and then finish with <b>Deploy → Manage deployments → New version</b> for it to take effect.",
  "<b>방법 B · 직접 연동 (OAuth)</b><br>Google Cloud Console에서 Calendar API를 켜고 OAuth 클라이언트 ID를 발급받아 설정에 입력합니다. 이 페이지는 <code>https://</code> 주소에 올려야 하며, 그 주소를 <b>승인된 자바스크립트 원본</b>에 등록해야 합니다.":
    "<b>Method B · Direct (OAuth)</b><br>Turn on the Calendar API in the Google Cloud Console, get an OAuth client ID and enter it in settings. This page must be hosted at an <code>https://</code> address, and that address must be registered under <b>Authorized JavaScript origins</b>.",
  "옵시디언 볼트 연동 (선택)":
    "Obsidian vault sync (optional)",
  "옵시디언 볼트와 연동":
    "Sync with Obsidian vault",
  "위 Apps Script 웹 앱이 구글 드라이브의 옵시디언 볼트(<code>Tasks.md</code>·주간 틀·확률 노트)를 읽고 쓸 수 있게 만들어 둔 경우에만 켜세요. 켜면 할 일을 <code>Tasks.md</code>와 주고받고, 목표·오늘 계획 카드와 '고르기' 목록이 나타납니다. <b>끄면</b> 할 일은 이 대시보드 안에만 저장되고(기기 간 동기화는 그대로), 볼트가 필요한 칸은 모두 숨겨집니다. 캘린더 연동에는 영향이 없습니다.":
    "Turn this on only if the Apps Script web app above can read and write your Obsidian vault in Google Drive (<code>Tasks.md</code>, weekly template, probability notes). When it's on, to-dos are exchanged with <code>Tasks.md</code>, and the goals and today's plan cards and the “Pick” list appear. <b>When it's off</b>, to-dos are stored only inside this dashboard (syncing across devices still works), and every section that needs the vault is hidden. Calendar sync isn't affected.",
  "기본 섹션 (<code>## </code> 제목)":
    "Default section (<code>## </code> heading)",
  "할 일을 추가할 때 따로 고르지 않으면 들어가는 섹션입니다. <code>Tasks.md</code>에 있는 제목과 같게 적으세요.":
    "The section a to-do goes into when you don't pick one while adding it. Enter the same heading as in <code>Tasks.md</code>.",
  "'과목'이라고 부를 섹션":
    "Section to call “subjects”",
  "이 섹션 아래의 <code>### </code> 제목은 '과목', 다른 섹션은 '주제'라고 부릅니다.":
    "Headings (<code>### </code>) under this section are called “subjects”, and those under other sections are called “topics”.",
  "데이터":
    "Data",
  "백업 파일":
    "Backup file",
  "JSON 내보내기":
    "Export JSON",
  "JSON 불러오기":
    "Import JSON",
  "캘린더 파일(.ics) 내보내기":
    "Export calendar file (.ics)",
  "브라우저 저장소에 보관됩니다. 기기를 옮기거나 브라우저 데이터를 지우기 전에 내보내 두세요.":
    "It's kept in your browser's storage. Export it before moving to another device or clearing browser data.",
  "화면 전환":
    "Switch screens",
  "오늘 남은 할 일·습관 수":
    "Remaining to-dos and habits today",
  "계획·할 일":
    "Plan · To-dos",
  "오늘 남은 공부 블록 수":
    "Remaining study blocks today",
  "7일 안의 마감 수":
    "Deadlines within 7 days",
  "달력·마감":
    "Calendar · Due",
  "돌아보기":
    "Review",
  "하루 닫기 남음":
    "Closing the day: steps left",
  "하루 닫기·기록":
    "Close the day · Log",
  "일, {n}월 {v}요일{opt}{opt2}":
    " {mn}, {vl}{opt}{opt2}",
  "{shortDate} {sleep} — 수면 기록 고치기":
    "{sleep} — edit sleep log for {shortDate}",
  "{text} 완료":
    "Mark {text} as done",
  "{text} 수정":
    "Edit {text}",
  "{text} 할 일 취소":
    "Cancel to-do {text}",
  "{text} 캘린더로 보내기":
    "Send {text} to calendar",
  "{text} 삭제":
    "Delete {text}",
  "{step} / 3단계":
    "Step {step} of 3",
  "시작하기":
    "Get started",
  "다음":
    "Next",
  "나중에 연결하기":
    "Connect later",
  "완료":
    "Done",
  "끄면 할 일은 이 대시보드 안에만 저장되고, 볼트가 필요한 칸은 모두 숨겨집니다. 설정에서 언제든 바꿀 수 있습니다.":
    "If off, to-dos are stored only inside this dashboard and the fields that need a vault are hidden. You can change this anytime in Settings.",
  "볼트 연동은 앞 단계에서 웹 앱을 연결해야 켤 수 있습니다. 설정에서 나중에 켤 수 있습니다.":
    "To turn on the vault link, connect a web app in the previous step first. You can also turn it on later in Settings.",
  "토큰을 입력해 주세요.":
    "Enter the token.",
  "연결했습니다. 저장돼 있던 데이터를 불러왔습니다.":
    "Connected. Your saved data was loaded.",
  "연결했습니다.":
    "Connected.",
  "시작 안내":
    "Getting started",
  "처음 안내 다시 보기":
    "Show the intro again",
  "캘린더 연동과 옵시디언 연동을 단계별로 다시 설정할 수 있습니다.":
    "Set up the calendar and Obsidian links again, step by step.",
  "마감 날짜":
    "Due date",
  "Daily Dashboard 시작하기":
    "Get started with Daily Dashboard",
  "건너뛰기":
    "Skip",
  "하루를 한 화면에서":
    "Your day on one screen",
  "할 일·공부 시간·루틴·습관·수면·복습을 챙기고 구글 캘린더와 함께 보는 개인 대시보드입니다.":
    "A personal dashboard for to-dos, study time, routines, habits, sleep and reviews, shown together with Google Calendar.",
  "오늘의 계획과 할 일, 습관":
    "Today's plan, to-dos and habits",
  "시간 추적(스톱워치·포모도로)과 과목별 기록":
    "Time tracking (stopwatch, Pomodoro) and per-subject logs",
  "달력과 시험·마감 D-day":
    "Calendar and exam / deadline countdowns",
  "하루 닫기, 수면·주간 기록":
    "Closing the day, sleep and weekly records",
  "처음에는 비어 있습니다. 데이터는 이 기기의 브라우저에 저장되고, 아래 설정을 하지 않아도 모든 기능을 쓸 수 있습니다. 계정 가입이 필요 없습니다.":
    "It starts empty. Data is stored in this device's browser, and every feature works without the optional setup below. No account is needed.",
  "구글 캘린더·기기 간 동기화 (선택)":
    "Google Calendar and cross-device sync (optional)",
  "연결 확인":
    "Check connection",
  "이미 쓰던 웹 앱이라면 URL과 토큰만 넣으세요. 저장해 둔 데이터가 있으면 자동으로 불러옵니다.":
    "If you already use a web app, just enter its URL and token. Any saved data is loaded automatically.",
  "웹 앱 만드는 방법":
    "How to create the web app",
  "캘린더 연동은 설정에서 언제든 바꿀 수 있고, 직접 연동(OAuth)도 고를 수 있습니다.":
    "You can change the calendar link anytime in Settings, and direct sign-in (OAuth) is available too.",
  "이전":
    "Back",
  "남은 할 일·습관":
    "To-dos and habits left",
  "밀린 공부 블록":
    "Overdue study blocks",
  "7일 안의 마감":
    "Due within 7 days",
  "본인의 구글 계정에 <b>Apps Script 웹 앱</b>(브리지)을 한 번 만들어 두면, 캘린더 일정을 불러오고 휴대폰·컴퓨터 사이에서 데이터를 맞춥니다. 웹 앱은 본인 계정에서만 실행되고, 데이터는 본인 구글 드라이브에 저장됩니다.":
    "Once you create an <b>Apps Script web app</b> (the bridge) in your own Google account, the dashboard can load your calendar events and sync data between your phone and computer. The web app runs only under your account, and the data is stored in your own Google Drive.",
  "<code>script.google.com</code>에서 <b>새 프로젝트</b>를 만들고, 기본 코드를 지운 뒤 저장소의 <code>bridge/google-calendar-bridge.gs</code> 내용을 붙여넣습니다(요구 버전 v19 이상).":
    "At <code>script.google.com</code>, create a <b>New project</b>, delete the default code, and paste the contents of <code>bridge/google-calendar-bridge.gs</code> from the repository (version v19 or newer is required).",
  "<b>프로젝트 설정 → 스크립트 속성</b>에 <code>TOKEN</code>을 추가하고, 본인만 아는 긴 문자열을 값으로 넣습니다. 코드 안에는 적지 않습니다.":
    "Under <b>Project Settings → Script Properties</b>, add <code>TOKEN</code> with a long string only you know as its value. Do not write it in the code.",
  "함수 목록에서 <code>setup</code>을 골라 한 번 실행하고 권한을 승인합니다.":
    "Pick <code>setup</code> in the function list, run it once and approve the permissions.",
  "<b>배포 → 새 배포 → 웹 앱</b>, 실행: <b>나</b> / 액세스: <b>모든 사용자</b>로 배포합니다.":
    "Deploy via <b>Deploy → New deployment → Web app</b>, with Execute as: <b>Me</b> and Who has access: <b>Anyone</b>.",
  "발급된 <code>/exec</code> URL과 토큰을 위 칸에 넣고 <b>연결 확인</b>을 누릅니다.":
    "Enter the issued <code>/exec</code> URL and the token in the fields above, then press <b>Check connection</b>.",
  "옵시디언을 쓰고 있고, 웹 앱이 드라이브에 올려 둔 볼트(<code>Tasks.md</code>·주간 틀·확률 노트)를 읽고 쓰게 해 둔 경우에만 필요합니다. 대부분의 사용자는 꺼 두면 됩니다.":
    "Only needed if you use Obsidian and have set up the web app to read and write the vault it keeps in Drive (<code>Tasks.md</code>, the weekly template and the probability note). Most people can leave this off.",
  "<code>Tasks.md</code>에 있는 제목과 같게 적으세요.":
    "Use the same heading as in <code>Tasks.md</code>.",
  "개인정보 안내":
    "Privacy notice",
  "이 앱에는 서버가 없습니다. 입력한 내용은 이 기기의 브라우저 저장소에만 있고, 직접 연동한 경우에만 본인의 Google 계정(Apps Script·캘린더)으로 전송됩니다. 백업 JSON에는 일기·수면·기록이 그대로 들어 있으니 공유하지 마세요. 글꼴은 이 앱에 포함되어 있어 글꼴 때문에 외부로 나가는 요청은 없습니다.":
    "This app has no server. What you enter stays in this device's browser storage, and is sent only to your own Google account (Apps Script, Calendar) if you set up a link. The backup JSON contains your journal, sleep and records as they are, so do not share it. Fonts are bundled with the app, so no request goes out for them.",
  "블록을 다른 시각·요일로 옮기고, 매주 반복(주간-틀.md)도 고치는 모드":
    "Move blocks to another time or day, and edit the weekly repeat (weekly-template.md)",
  "<b>블록 수정</b> — 이 모드에서만 블록을 옮길 수 있다. 블록의 '고르기' → 빈 시간의 '여기로'(또는 '시각 지정'). 다른 요일로 옮기려면 고른 뒤 주간에서 요일을 바꾼다. '원래 자리로'로 되돌린다. 고르기는 그날만 옮기고 주간-틀.md는 바뀌지 않는다":
    "<b>Edit blocks</b> — blocks can only be moved in this mode. Press “Pick” on a block, then “Move here” (or “Set time”) on a free slot. To move to another day, pick the block and then change the day in Week. “Back to original” undoes it. Picking moves it for that day only; weekly-template.md is not changed.",
  "<b>반복 수정</b> — 블록 수정 모드에서 블록의 '반복 수정'이나 위쪽 '블록 추가'로 주간-틀.md의 표를 직접 고친다. 요일·시각·이름·과목·최소판을 바꾸거나 블록을 새로 넣고 지울 수 있으며 매주 반복에 반영된다. 지운 블록은 '지운 블록'에서 복원한다. 옵시디언에서는 Pull하면 보인다":
    "<b>Edit repeat</b> — in Edit-blocks mode, use a block's “Edit repeat” or “Add block” at the top to edit the table in weekly-template.md directly. You can change days, times, name, subject and minimum version, or add and delete blocks, and it applies every week. Deleted blocks can be restored from “Deleted blocks”. In Obsidian they show up after a Pull.",
  "반복 블록 수정":
    "Edit repeating block",
  "반복 블록 추가":
    "Add repeating block",
  "주간-틀.md의 표를 고칩니다 — 매주 반복에 반영됩니다. 이 날만 옮기려면 '고르기'를 쓰세요.":
    "This edits the table in weekly-template.md and applies every week. To move a block for one day only, use “Pick”.",
  "요일":
    "Days",
  "평일":
    "Weekdays",
  "주말":
    "Weekend",
  "매일":
    "Every day",
  "끝":
    "End",
  "종류":
    "Type",
  "할 일 (블록 이름)":
    "Task (block name)",
  "과목 <small class=\"mini\">Tasks.md ### 제목의 앞부분 · 여러 개는 쉼표</small>":
    "Subject <small class=\"mini\">start of a Tasks.md ### heading · separate several with commas</small>",
  "비우면 할 일이 붙지 않습니다":
    "Leave empty to attach no tasks",
  "과목 고르기":
    "Pick subjects",
  "끝나는 조건":
    "Finish when",
  "이걸 하면 블록이 끝난 것 (한 줄)":
    "Doing this finishes the block (one line)",
  "밀렸을 때 (최소판)":
    "When behind (minimum version)",
  "줄이지 않음":
    "Don't shorten",
  "먼저 뺌":
    "Drop first",
  "분으로 줄임":
    "Shorten to minutes",
  "분":
    "min",
  "줄일 분":
    "Minutes to shorten to",
  "매주에서 지우기":
    "Delete from weekly",
  "주간-틀.md의 이 블록을 고칩니다 — 매주 반복에 반영":
    "Edits this block in weekly-template.md — applies every week",
  "반복 수정":
    "Edit repeat",
  "주간-틀.md에 새 블록을 더합니다 — 매주 반복":
    "Adds a new block to weekly-template.md — repeats every week",
  "블록 추가":
    "Add block",
  "주간-틀.md 사본이 여러 개라 반복 수정은 쉽니다 — Drive에서 옛 사본을 정리하세요.":
    "There are several copies of weekly-template.md, so weekly editing is paused — clean up the old copies in Drive.",
  "매주 고치려면 Apps Script 브리지를 v{ver} 이상으로 배포하세요.":
    "To edit weekly, deploy the Apps Script bridge as v{ver} or newer.",
  "고르기 = 이 날만 옮김 · 반복 수정 = 주간-틀.md를 고침":
    "Pick = move for this day only · Edit repeat = edits weekly-template.md",
  "주간-틀.md가 그 사이에 바뀌어 저장하지 않았습니다 — 최신 표로 다시 불러왔으니 확인하고 다시 해 주세요.":
    "weekly-template.md changed in the meantime, so nothing was saved — the latest table has been reloaded; please check and try again.",
  "{hint} — 반복 수정을 쓰려면 필요합니다.":
    "{hint} — needed for weekly editing.",
  "주간-틀.md를 고치지 못했습니다: {v}":
    "Couldn't edit weekly-template.md: {v}",
  "요일을 하나 이상 고르세요.":
    "Pick at least one day.",
  "시작·끝 시각을 입력하세요.":
    "Enter the start and end times.",
  "끝이 시작보다 늦어야 합니다.":
    "The end must be later than the start.",
  "할 일(블록 이름)을 입력하세요.":
    "Enter the task (block name).",
  "최소판은 블록보다 짧은 분이어야 합니다.":
    "The minimum version must be shorter than the block, in minutes.",
  "겹치는 블록: {join}":
    "Overlaps: {join}",
  "'{title}'이(가) 다른 블록과 겹칩니다: {join} — 그래도 저장할까요?":
    "“{title}” overlaps another block: {join} — save anyway?",
  "'{title}'을(를) 주간-틀.md에 더했습니다 — 옵시디언에서 Pull하면 보입니다.":
    "Added “{title}” to weekly-template.md — it shows in Obsidian after a Pull.",
  "'{title}'을(를) 주간-틀.md에서 고쳤습니다 — 매주 반복에 반영됩니다. 옵시디언에서 Pull하면 보입니다.":
    "Updated “{title}” in weekly-template.md — it applies every week and shows in Obsidian after a Pull.",
  "'{title}'을(를) 매주에서 지울까요? 주간-틀.md의 '지운 블록' 표로 옮겨지고, 이 화면의 '지운 블록'에서 되살릴 수 있습니다.":
    "Delete “{title}” from the weekly plan? It moves to the “Deleted blocks” table in weekly-template.md and can be restored from “Deleted blocks” on this screen.",
  "'{title}'을(를) 지웠습니다 — 수정 모드 아래 '지운 블록'에서 복원할 수 있습니다.":
    "Deleted “{title}” — restore it from “Deleted blocks” below, in edit mode.",
  "지운 블록 {n}개":
    "{n} deleted {n:block|blocks}",
  "복원":
    "Restore",
  "완전히 지우기":
    "Delete for good",
  "'{title}'을(를) 되살렸습니다.":
    "Restored “{title}”.",
  "'{title}'을(를) 주간-틀.md에서 완전히 지울까요? 되돌릴 수 없습니다.":
    "Delete “{title}” from weekly-template.md for good? This can't be undone.",
  "'{title}'을(를) 완전히 지웠습니다.":
    "Deleted “{title}” for good.",
});
/* 블록 고치기 창 · 블록에 안 붙은 할 일 (이관_직접-편집 ①) */
Object.assign(I18N_DICT.en, {
  "길이 바꿈 · 원래 {fmtClock}":
    "Length changed · was {fmtClock}",
  "{title} 고치기 — {dayClock}–{dayClock2}":
    "Edit {title} — {dayClock}–{dayClock2}",
  "{dayClock}–{dayClock2} 빈 시간에 블록 추가":
    "Add a block in the free time {dayClock}–{dayClock2}",
  "＋ 블록":
    "+ Block",
  "'{title}' 고치기":
    "Edit “{title}”",
  "주간-틀.md 표에 더합니다 — 매주 반복됩니다. 이름·요일·시작·끝만 채워도 됩니다.":
    "Adds a row to weekly-template.md — it repeats every week. Name, days, start and end are enough.",
  "주간-틀.md 표를 고칩니다 — {days} 모두에 반영됩니다.":
    "Edits weekly-template.md — applies to all of {days}.",
  "주간-틀.md 표를 고칩니다 — 매주 반복에 반영됩니다.":
    "Edits weekly-template.md — applies every week.",
  "{day} 하루만 바꿉니다 — 주간-틀.md는 그대로입니다.":
    "Changes {day} only — weekly-template.md stays as it is.",
  "이번 주만 저장":
    "Save for this week",
  "매주 저장":
    "Save every week",
  "최소판":
    "Minimum version",
  "채운 칸: {list}":
    "Filled in: {list}",
  "과목 · 끝나는 조건 · 최소판 (비워도 됩니다)":
    "Subject · finish when · minimum version (optional)",
  "날짜를 고르세요.":
    "Pick a date.",
  "이름을 입력하세요.":
    "Enter a name.",
  "길이 {fmtClock}":
    "Length {fmtClock}",
  "'{title}'을(를) {dayWhere}–{dayClock}로 바꿨습니다(이번 주만) — 다시 눌러 '원래대로'로 되돌립니다.":
    "Changed “{title}” to {dayWhere}–{dayClock} (this week only) — tap it again and use “Reset” to undo.",
  "'{title}'을(를) 지웠습니다 — 위쪽 '지운 블록'에서 복원할 수 있습니다.":
    "Deleted “{title}” — restore it from “Deleted blocks” above.",
  "블록에 안 붙은 할 일 {n}개":
    "{n} {n:task|tasks} not in any block",
  "블록 고치기":
    "Edit block",
  "바꿀 범위":
    "What to change",
  "매주":
    "Every week",
  "이번 주만":
    "This week only",
  "블록 이름":
    "Block name",
  "예: 복습":
    "e.g. Review",
  "블록 통째로 옮기기":
    "Move the whole block",
  "−15분":
    "−15 min",
  "+15분":
    "+15 min",
  "더보기":
    "More",
  "지우기":
    "Delete",
  "원래대로":
    "Reset",
  "＋ 블록 추가":
    "+ Add block",
  "<b>블록 누르기</b> — 블록의 시각이나 이름을 누르면 고치기 창이 열린다. 요일·시작·끝을 바로 바꾸거나 ±15분으로 통째로 옮긴다. '매주'는 주간-틀.md 표를 고치고, '이번 주만'은 그날만 바꾼다(표는 그대로). 빈 시간을 누르면 그 자리에 블록을 더한다":
    "<b>Tap a block</b> — tap a block's time or name to open the edit sheet. Change the days, start and end directly, or move the whole block by ±15 minutes. “Every week” edits the weekly-template.md table; “This week only” changes just that day (the table stays). Tap free time to add a block there.",
  "<b>빈 시간에 넣을 만한 일</b> — 그날 블록 과목에 안 붙은 할 일 중 📅가 3일 안이거나 지난 것(🛫가 지난 것은 자리가 남을 때만)을, 할 일에 적힌 '(N분'만큼 지금 이후 빈 시간에 날짜순으로 넣어 보여 준다. 제안일 뿐 Tasks.md·주간-틀.md는 바뀌지 않는다. 빈 시간 줄의 '할 일 N ▾'를 누르면 펼쳐진다. 길이가 안 적혔거나 자리가 없으면 맨 위 '블록에 안 붙은 할 일'에 남는다":
    "<b>Fits in free time</b> — tasks that don't match any block subject that day, dated (📅) within 3 days or earlier (started 🛫 ones only if room is left), are placed into free time after now, earliest date first, using the “(N분” length written in the task. It's only a suggestion — Tasks.md and the weekly template don't change. Tap “N tasks ▾” on the free-time row to show them. Tasks without a length or that don't fit stay in “Tasks not in any block” at the top.",
  "빈 시간에 넣을 만한 일 · {n}분":
    "Fits in free time · {n} min",
  "{n}분":
    "{n} min",
  "할 일 {n}":
    "{n} {n:task|tasks}",
  "빈 시간에 넣을 만한 일 {n}개 {opt}":
    "{n} {n:task fits|tasks fit} in this free time — {opt}"
});
Object.assign(I18N_DICT.en, {
  "{title} 했음 — 눌러 되돌리기":
    "{title} done — tap to undo",
  "기록으로 채움":
    "Filled by tracked time",
  "{title} 했음으로 표시":
    "Mark {title} as done",
  "{title} 버튼 더 보기":
    "More actions for {title}",
});
Object.assign(I18N_DICT.en, {
  "메모: {memo}": "Note: {memo}",
  "주간-틀.md '날짜별 블록' 표의 이 날짜 행을 씁니다 — 매주 표는 이 날 쓰지 않습니다":
    "Uses this date's rows in the “Dated blocks” table of weekly-template.md — the weekly table is not used on this day",
  "날짜별 계획": "Dated plan",
  "이 날만": "This day only",
  "{day} 하루만 바꿉니다 — 주간-틀.md '날짜별 블록' 표에 이 날 계획으로 적습니다(Claude도 읽고 고칩니다).":
    "Changes {day} only — writes it as that day's plan in the “Dated blocks” table of weekly-template.md (Claude reads and edits it too).",
  "{day}은(는) 날짜별 계획이라 매주 표를 고쳐도 그날에는 보이지 않습니다.":
    "{day} has a dated plan, so weekly edits won't show on that day.",
  "이 날을 매주로 되돌리기": "Back to weekly for this day",
  "이 날만 저장": "Save for this day",
  "'{title}'이(가) 그날 다른 블록·일정과 {join}에서 겹칩니다. 그래도 저장할까요?":
    "“{title}” overlaps other blocks or events that day at {join}. Save anyway?",
  "'{title}'을(를) {day} 계획에 적었습니다 — 주간-틀.md '날짜별 블록' 표.":
    "Wrote “{title}” into the plan for {day} — “Dated blocks” table in weekly-template.md.",
  "'{title}'을(를) {day}에서 지울까요? 이 날 계획(날짜별 블록)에서만 빠지고 매주 표는 그대로입니다.":
    "Remove “{title}” from {day}? It leaves only that day's plan (dated blocks); the weekly table stays.",
  "이 날의 마지막 블록이라 지우면 매주 표로 돌아갑니다 — '이 날을 매주로 되돌리기'를 쓰세요.":
    "This is the day's last block, so removing it would fall back to the weekly table — use “Back to weekly for this day”.",
  "'{title}'을(를) 이 날 계획에서 지웠습니다.": "Removed “{title}” from this day's plan.",
  "{day}의 날짜별 계획을 지우고 매주 표로 되돌릴까요? 주간-틀.md '날짜별 블록' 표에서 그날 행이 모두 빠집니다.":
    "Clear the dated plan for {day} and go back to the weekly table? All of that day's rows leave the “Dated blocks” table.",
  "{day}을(를) 매주 표로 되돌렸습니다.": "{day} is back on the weekly table.",
  "메모 <small class=\"mini\">이 날만 · 바꾼 점·결과 한 줄</small>": "Note <small class=\"mini\">this day only · one line on what changed or how it went</small>",
  "예: 시험 끝나고 바로 학교에서": "e.g. right after the exam, at school",
});
Object.assign(I18N_DICT.en, {
  "메모": "Note",
  "이 날만 · 바꾼 점·결과 한 줄": "this day only · one line on what changed or how it went",
});
Object.assign(I18N_DICT.en, {
  "<b>날짜별 계획</b> — 주간-틀.md '날짜별 블록' 표에 그 날짜 행이 있으면 그날은 매주 표 대신 그 행들을 쓴다(위에 '날짜별 계획' 표시). Claude가 시험 주 같은 계획을 여기에 적고, 블록 고치기 창의 '이 날만'으로 고친 시각·이름·메모도 여기에 적힌다. '이 날을 매주로 되돌리기'로 그날 행을 지운다":
    "<b>Dated plan</b> — if the “Dated blocks” table in weekly-template.md has rows for a date, that day uses those rows instead of the weekly table (marked “Dated plan” at the top). Claude writes plans such as exam weeks there, and times, names and notes you change with “This day only” in the edit sheet are written there too. “Back to weekly for this day” removes that day's rows.",
});
/* 2026-12-18 저장·동기화 안정화 (Codex 점검 P0) */
Object.assign(I18N_DICT.en, {
  "이 기기에 저장 실패":
    "Couldn't save on this device",
  "브라우저 저장 공간이 가득 찼을 수 있습니다. 바뀐 내용은 화면을 닫기 전까지 남아 있습니다.":
    "Your browser's storage may be full. Your changes stay here until you close this page.",
  "다시 저장":
    "Save again",
  "저장했습니다.":
    "Saved.",
  "동기화 중입니다. 끝나면 다시 올립니다.":
    "Sync in progress. Your latest changes will be sent when it finishes.",
  "동기화 서버에 올리지 못했습니다. 이 기기의 데이터는 그대로 있습니다.":
    "Couldn't upload to the sync server. The data on this device is unchanged.",
});
/* 2026-12-18 백업 파일 내보내기·불러오기 개선 */
Object.assign(I18N_DICT.en, {
  "웹 앱 URL과 토큰을 파일에 넣습니다. 이 파일을 가진 사람은 내 캘린더·드라이브 연동에 접근할 수 있습니다. 계속할까요?":
    "The web app URL and token will be written to the file. Anyone with this file can reach your Calendar and Drive connection. Continue?",
  "JSON 객체가 아닙니다": "it is not a JSON object",
  "할 일 목록(todos)이 없습니다": "it has no to-do list (todos)",
  "'{k}' 칸의 형식이 맞지 않습니다": "the '{k}' field has the wrong format",
  "공부 기록": "Study sessions",
  "공부 계획": "Study plans",
  "습관": "Habits",
  "수면 기록": "Sleep entries",
  "회고": "Journal entries",
  "운동 기록": "Workout logs",
  "되돌릴 백업이 없습니다.": "There is no backup to restore.",
  "불러오기 전 상태로 되돌렸습니다.": "Restored the state from before the import.",
  "JSON 파일이 아닙니다": "it is not a JSON file",
  "불러오기 실패: {why}. 대시보드에서 내보낸 JSON 파일인지 확인해 주세요.": "Import failed: {why}. Check that this is a JSON file exported from the dashboard.",
  "이 기기의 기록을 파일 내용으로 바꿉니다.": "This replaces the records on this device with the file's contents.",
  "파일 저장 시각: {d}": "File saved: {d}",
  "지금 → 파일": "Now → file",
  "파일에 연동 정보가 있지만 적용하지 않고, 이 기기의 연동 설정을 그대로 둡니다.": "The file contains connection details, but they won't be applied. This device keeps its own connection settings.",
  "되돌리기용 백업을 저장할 공간이 없어 불러오지 않았습니다.": "Not imported: there is no room to keep a backup for undo.",
  "불러온 데이터를 화면에 그리지 못해 원래대로 두었습니다.": "The imported data couldn't be displayed, so nothing was changed.",
});
Object.assign(I18N_DICT.en, {
  "내보낼 때 연동 정보(웹 앱 URL·토큰) 포함": "Include connection details (web app URL, token) when exporting",
  "불러오기 전으로 되돌리기": "Undo the last import",
});
Object.assign(I18N_DICT.en, {
  "불러오기 전 상태({at})로 되돌릴까요? 불러온 뒤에 더하거나 고친 기록은 남깁니다.":
    "Go back to the state before the import ({at})? Records you added or changed after the import are kept.",
  "이 기기에 저장하지 못해 되돌리지 않았습니다.": "Couldn't save on this device, so nothing was undone.",
  "되돌렸습니다. 동기화 서버에는 아직 올리지 못했습니다.": "Undone. It hasn't reached the sync server yet.",
  "이전 불러오기를 처리 중입니다.": "Still handling the previous import.",
  "확정하기 전에는 이 기기와 동기화 서버에 아무것도 쓰지 않습니다. 확정하면 지금 상태를 되돌리기용으로 보관하고, 동기화 서버와 다시 비교해 다른 기기의 새 기록은 남깁니다.":
    "Nothing is written to this device or the sync server until you confirm. When you confirm, the current state is kept for undo, and the sync server is checked again so new records from other devices are kept.",
  "이 기기에 저장하지 못해 불러오지 않았습니다.": "Couldn't save on this device, so the file wasn't imported.",
  "데이터를 불러왔습니다. 동기화 서버에는 아직 올리지 못했습니다(다음 동기화 때 다시).": "Data imported. It hasn't reached the sync server yet (it will retry on the next sync).",
  "데이터를 불러왔습니다. 설정의 데이터 항목에서 되돌릴 수 있습니다.": "Data imported. You can undo it under Data in Settings.",
  "미리보기 뒤에 다른 탭에서 바뀐 내용도 남겼습니다.": "Changes made in another tab after the preview were kept too.",
  "브라우저 저장소에 보관됩니다. 기기를 옮기거나 브라우저 데이터를 지우기 전에 내보내 두세요. 연동 정보는 기본으로 빼고 내보내며, 불러올 때는 파일에 있어도 적용하지 않고 이 기기의 연동을 그대로 둡니다. 불러오기는 미리보기에서 확정해야 적용됩니다.":
    "It's kept in your browser's storage. Export it before moving to another device or clearing browser data. Connection details are left out by default, and when importing they are never applied even if the file has them: this device keeps its own connection. An import only takes effect after you confirm the preview.",
  /* 습관 잠시 쉬기 (2026-12-18) */
  "{name} 잠시 쉬기": "Pause {name}",
  "끝 (선택)": "End (optional)",
  "쉬기": "Pause",
  "쉬는 날은 놓친 날로 세지 않아 연속 기록이 이어집니다. 끝 날짜를 비우면 '다시 시작'을 누를 때까지 쉽니다.":
    "Paused days don't count as misses, so your streak carries on. Leave the end date empty to pause until you press Resume.",
  "{s}부터 {e}까지 쉬기 예정": "Pause planned {s}–{e}",
  "{s}부터 쉬기 예정": "Pause planned from {s}",
  "쉬는 중 · {e}까지": "Paused · until {e}",
  "쉬는 중 · 끝 날짜 없음": "Paused · no end date",
  "쉬기 취소": "Cancel pause",
  "다시 시작": "Resume",
  "잠시 쉬기": "Pause",
  "시험·여행 기간 — 놓친 날로 세지 않음": "For exams or trips — those days don't count as misses",
  "쉰 날 빼고 {a}일 중": "{a} active {a:day|days}:",
  "쉼": "paused",
  "시작 날짜를 골라 주세요.": "Pick a start date.",
  "끝 날짜가 시작보다 앞입니다.": "The end date is before the start date.",
  "'{name}' 쉬는 동안은 놓친 날로 세지 않습니다.": "While {name} is paused, those days won't count as misses.",
  "쉬기 예정을 취소했습니다.": "Planned pause cancelled.",
  "'{name}'을 오늘부터 다시 셉니다.": "{name} counts again from today.",
  /* 습관 하는 요일 (2026-12-25) */
  "{name} 하는 요일": "Days for {name}",
  "하는 요일": "Days of the week",
  "월·수·토처럼 정한 요일만 세기": "Count only the days you choose, like Mon, Wed and Sat",
  "적용 범위": "Apply to",
  "지난 기록까지": "Past records too",
  "오늘부터": "From today",
  "고르지 않은 요일은 놓친 날로 세지 않아 연속 기록이 이어집니다. 그날에도 했으면 체크하세요. 한 날로 셉니다.":
    "Days you don't pick don't count as misses, so your streak carries on. If you do it on one of those days anyway, check it and it counts as done.",
  "{a}일 중": "{a} {a:day|days}:",
  "쉬는 요일": "rest day",
  "요일을 하나 이상 골라 주세요.": "Pick at least one day.",
  "'{name}'을 매일 셉니다.": "{name} now counts every day.",
  "'{name}'을 {days}만 셉니다.": "{name} now counts only on {days}.",
  "습관마다 하는 날이 다르면 <b>⋯</b>의 <b>하는 요일</b>에서 고릅니다(예: 월·수·토). 고르지 않은 요일은 체크하지 않아도 연속·최장·달성률에서 놓친 날로 세지 않습니다.":
    "If a habit isn't for every day, choose its days under <b>⋯</b> → <b>Days of the week</b> (for example Mon, Wed, Sat). Leaving the other days unchecked doesn't count as a miss in your streak, best run or completion rate.",
  /* 습관 보관 (2026-12-30) */
  "보관": "Archive",
  "더는 기록하지 않는 습관 — 지난 기록은 남습니다": "For habits you no longer track — past records are kept",
  "보관 중": "archived",
  "보관한 습관": "Archived habits",
  "{d}부터 보관 중": "Archived since {d}",
  "{d}부터 보관": "Archived {d}",
  "{name} 복원": "Restore {name}",
  "{name} 삭제": "Delete {name}",
  "{name} 기록 보기": "Records for {name}",
  "기록 보기": "View records",
  "기록 접기": "Hide records",
  "체크 {n}일 · 최장 {best}일": "{n} {n:day|days} checked · best {best}",
  "{n}일": "{n}d",
  "체크한 날 없음": "No days checked",
  "한 것": "What you did",
  "지금 기록하는 습관이 없습니다. '+ 습관'으로 추가하거나 아래 '보관한 습관'에서 복원하세요.": "No active habits. Add one with “+ Habit”, or restore one from “Archived habits” below.",
  "'{name}'을 보관했습니다. 지난 기록은 카드 아래 '보관한 습관'에 있습니다.": "{name} archived. Its records are under “Archived habits” at the bottom of this card.",
  "'{name}'을 복원했습니다. 오늘부터 다시 셉니다.": "{name} restored. It counts again from today.",
  "더는 기록하지 않는 습관은 <b>⋯</b>의 <b>보관</b>을 누릅니다. 그날부터 목록과 달성률에서 빠지고, 지난 기록은 카드 아래 '보관한 습관'에 남아 언제든 복원할 수 있습니다. 잠깐 쉬는 것이면 <b>잠시 쉬기</b>를 쓰세요. <b>삭제</b>는 기록까지 지웁니다.":
    "For a habit you no longer track, press <b>⋯</b> → <b>Archive</b>. It leaves the list and completion rates from that day, and its past records stay under “Archived habits” at the bottom of this card, where you can restore it any time. For a short break, use <b>Pause</b> instead. <b>Delete</b> removes the records too.",
  /* 주간 분석 (2026-12-18) */
  "주간 분석": "Weekly analysis",
  "이전 주": "Previous week",
  "다음 주": "Next week",
  "공부 시간 · 최근 4주": "Study time · last 4 weeks",
  "언제 공부했나 · 시간대별": "When you studied · by hour",
  "과목별 · 지난 주와 비교": "By subject · vs. the week before",
  "생활 리듬": "Daily rhythm",
  "기록에서 이 기기가 계산한 값입니다.": "Calculated on this device from your records.",
  "회고용으로 복사": "Copy for review",
  "공부 {total}": "Study {total}",
  "지난주보다 {d}": "{d} vs. last week",
  "4주 평균 {avg}": "4-week avg {avg}",
  "{line} 넘겨 잔 다음 날 공부 {late}, 아닌 날 {ok} ({r}% 적음)": "After going to bed past {line}: {late} of study the next day, vs. {ok} otherwise ({r}% less)",
  "최근 8주 {n}일": "last 8 weeks, {n} days",
  "첫 공부 시작 평균 {t} · 12시 넘어 시작한 날 {pm}/{n}": "First study session avg {t} · started after noon on {pm}/{n} days",
  "가장 많이 한 시간대 {a}–{b}시 ({p}%)": "Busiest hours {a}:00–{b}:00 ({p}%)",
  "며칠째 옮겨지고 있는 할 일 {n}개": "{n} to-dos keep getting moved to the next day",
  "지난 주": "Last week",
  "{n}주 전": "{n} weeks ago",
  "이 주에는 분석할 기록이 없습니다.": "Nothing recorded this week to analyse.",
  "기록이 더 쌓이면 눈에 띄는 점을 여기에 적습니다.": "Once more is recorded, notable patterns will show up here.",
  "이번 주는 오늘까지": "This week: up to today",
  "시": ":00",
  "요일·시간대별 공부 시간. 가장 많이 한 시간대 {a}–{b}시": "Study time by weekday and hour. Busiest hours {a}:00–{b}:00",
  "12시 이후 {p}%": "{p}% after noon",
  "이 주 공부 기록 없음": "No study recorded this week",
  "평균 취침 {t} · {line} 넘김 {n}일": "Avg bedtime {t} · past {line} on {n} days",
  "끝낸 할 일": "completed",
  "미뤘다 끝낸 것 {n}": "{n} after being moved",
  "지금 옮겨지는 것 {n}": "{n} still being moved",
  "습관 없음": "No habits",
  "공부한 날 {n}/{m}": "Studied on {n}/{m} days",
  "과목별": "By subject",
  "수면 평균 {v} · 끝낸 할 일 {td} · 습관 {hb} · 하루 닫기 {gm}": "Avg sleep {v} · to-dos done {td} · habits {hb} · day closed {gm}",
  "주간 분석을 복사했습니다.": "Weekly analysis copied.",
  "복사하지 못했습니다.": "Couldn't copy.",
  "Tasks.md에서 이 줄 지우기": "Delete this line from Tasks.md",
  "{text} 지우기": "Delete {text}",
  "+ 새 섹션…": "+ New section…",
  "새 섹션": "New section",
  "새 섹션 이름": "New section name",
  "새 섹션 이름을 입력하세요.": "Enter a name for the new section.",
  "Tasks.md에서 이 줄을 지움(기록이 남지 않음)": "Deletes this line from Tasks.md (leaves no record)",
  "Apps Script 브리지를 v22 이상으로 배포하면 지울 수 있습니다.": "Deploy the Apps Script bridge as v22 or newer to delete.",
  "'{text}'\n\n이 줄을 Tasks.md에서 지울까요? 취소와 달리 기록이 남지 않고, 대시보드에서 되돌릴 수 없습니다.":
    "'{text}'\n\nDelete this line from Tasks.md? Unlike cancelling, it leaves no record and can't be undone from the dashboard.",
  "'{text}' 지웠습니다 — 옵시디언에서 Pull하면 보입니다.": "Deleted '{text}'. Pull in Obsidian to see it.",
  "지우지 못했습니다: {v}": "Couldn't delete: {v}",
  "카드 구성": "Cards",
  "체크를 끄면 그 카드를 숨깁니다. ↑↓는 같은 탭 안에서 순서를 바꿉니다. 바로 적용되고, 동기화를 쓰면 다른 기기에도 같게 보입니다.":
    "Uncheck a card to hide it. ↑↓ change the order within the same tab. Changes apply right away, and with sync your other devices show the same.",
  "기본 배치로 되돌리기": "Restore default layout",
  "이 탭의 카드를 모두 숨겼습니다.": "You've hidden every card in this tab.",
  "설정에서 카드 켜기": "Show cards in Settings",
  "연동하면 보임": "Shown when connected",
  "{name} 위로": "Move {name} up",
  "{name} 아래로": "Move {name} down",
  "카드를 기본 배치로 되돌렸습니다.": "Cards are back to the default layout.",
  "'{name}' 카드를 숨겨 두었습니다. 설정의 '카드 구성'에서 켤 수 있습니다.": "The '{name}' card is hidden. Turn it on under Cards in Settings.",
});
/* 버전 표시 (설정 > 데이터 아래) */
Object.assign(I18N_DICT.en, {
  "버전": "Version",
  "앱 {app} · Apps Script 브리지 v{bridge} 이상 필요": "App {app} · needs Apps Script bridge v{bridge} or newer",
});
/* 시험 → 과목 → 세부 과목 */
Object.assign(I18N_DICT.en, {
  "세부 과목": "Sub-subject",
  "+ 함께 한 과목": "+ Also studied",
  "이 과목 빼기": "Remove this subject",
  "{n}번째 과목": "Subject {n}",
  "{n}번째 과목 시간(분)": "Minutes for subject {n}",
  "한 과목의 시간을 고치면 나머지가 맞춰집니다.": "Change one and the rest adjust.",
  "여러 과목": "Several subjects",
  "시간 똑같이 나눔": "split evenly",
  "시간 직접 나눔": "split by hand",
  "과목마다 1분 이상, 모두 더해 {fmtHM}이 되게 적어 주세요.": "Give each subject at least 1 minute, adding up to {fmtHM}.",
  "과목 미지정": "Subject not set",
  "시험 · 과목 고르기": "Pick an exam or subject",
  "시험 또는 과목": "Exam or subject",
  "그 밖": "Other",
  "세부 미지정": "Sub-subject not set",
  "자동: {sub}": "Auto: {sub}",
  "수학: 대수학(대수), 해석학(해석, 미적분)": "Math: Algebra(algebra), Analysis(analysis, calculus)",
  "한 줄에 한 과목씩 '과목: 세부 과목(찾을 말)' 꼴로 적습니다. 기록의 할 일 글에 그 말이 있으면 세부 과목으로 나누고, 지난 기록에도 바로 적용됩니다. 과목 이름에 ' — '가 있으면 앞을 시험, 뒤를 과목으로 봅니다.":
    "One subject per line, as 'Subject: Sub-subject(words to look for)'. A log goes under a sub-subject when its to-do text contains one of the words, and past logs are sorted right away too. If a subject name contains ' — ', the part before it is the exam and the part after it is the subject.",
});
