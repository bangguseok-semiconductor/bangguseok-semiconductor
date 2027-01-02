import { processIntro } from './fabscope/processIntro'
import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { Icon } from './Icon'
import type { NavLesson } from './lessonNav'
import { fabLessons, fabLessonIds, type FabLessonId } from './fabscope/fabLessons'
import { readStep, stepsOf } from './fabscope/steps'
import { againIn, readStudy, studyTopics } from './fabscope/study/progress'
import { Meter, StudyRoom } from './StudyRoom'
/* 공정 안에서 무엇을 공부할지 고르는 화면. 고르면 공부 화면이 따로 열리고, 나오면 여기로 돌아와요.
   주제로 나눈 공정(식각)은 주제를, 아직인 공정은 장비 안의 단계를 보여 줘요 */
const load = () => import('./fabscope/FabLesson'),
  FabLesson = lazy(() => load().then((m) => ({ default: m.FabLesson })))
type Row = { id: string; name: string; line?: string; min?: number; done: boolean; at?: string; again?: number }
export type Open = { topic: string } | { step: number }
export function StudyProcess({ id, menu, profile, onBack, onWorkspace, onQuiz, onSwitch, onLine }: { id: FabLessonId; menu: ReactNode; profile: ReactNode; onBack: () => void; onWorkspace: () => void; onQuiz: () => void; onSwitch: (id: NavLesson) => void; onLine: () => void }) {
  const [open, setOpen] = useState<Open | null>(null)
  useEffect(() => void load(), [])
  const back = () => setOpen(null)
  if (open)
    return (
      <>
        {menu}
        <Suspense fallback={<div className="fab-wait" role="status">학습 화면을 불러오는 중이에요</div>}>
          <FabLesson id={id} open={open} profile={profile} onExit={back} onMission={onQuiz} onSwitch={onSwitch} onLine={onLine} />
        </Suspense>
      </>
    )
  const intro = processIntro[id],
    def = fabLessons[id],
    topics = studyTopics[id],
    steps = stepsOf(def)
  let rows: Row[], next: number, going: boolean
  if (topics) {
    const s = readStudy(id)
    rows = topics.map((t) => ({ ...t, done: s.done.includes(t.id), again: againIn(s, t.id).length, at: !s.done.includes(t.id) && s.at[t.id] ? '학습 중' : undefined }))
    const last = rows.findIndex((r) => r.id === s.topic && !r.done)
    next = last >= 0 ? last : rows.findIndex((r) => !r.done)
    going = !!s.topic
  } else {
    const s = readStep(id)
    rows = steps.map((t, i) => ({ id: String(i), name: t.title, done: !!s && i <= s.m }))
    next = s ? rows.findIndex((r) => !r.done) : 0
    going = !!s
  }
  const done = rows.filter((r) => r.done).length,
    unit = topics ? '주제' : '단계',
    go = (i: number) => setOpen(topics ? { topic: rows[i].id } : { step: i }),
    to = next < 0 ? 0 : next
  return (
    <StudyRoom
      menu={menu}
      onWorkspace={onWorkspace}
      left={
        <button type="button" className="srBack" onClick={onBack}>
          <Icon name="chevron-left" size={20} />
          공정 고르기
        </button>
      }
    >
      <main className="srMain srInside">
        <section className="srCover" aria-label={def.title}>
          <div className="srFace">
            <img src={`thumbs/${id}.jpg`} alt="" />
            <div>
              <h1>
                제{fabLessonIds.indexOf(id) + 1}공정 · {def.name}
              </h1>
              <p>{def.sub}</p>
              <Meter done={done} total={rows.length} text={done ? `${rows.length}개 ${unit} 중 ${done}개 ${topics ? '끝냄' : '완료'}` : `${unit} ${rows.length}개`} />
            </div>
          </div>
          <button type="button" className="catalog-cta is-primary" onClick={() => go(to)}>
            {next < 0 ? '처음부터 다시 보기' : going ? '이어서 공부하기' : '1번부터 시작하기'}
          </button>
          <div className="srMore">
            {topics && (
              <button type="button" className="srQuiet" onClick={() => setOpen({ step: 0 })}>
                {def.name} 장비 배우기
              </button>
            )}
            <button type="button" className="srQuiet" onClick={onLine}>
              라인 보기
            </button>
            <button type="button" className="srQuiet" onClick={onQuiz}>
              퀴즈 풀기
            </button>
          </div>
        </section>
        <section className="srList" aria-labelledby="sr-list">
          <div className="srIntro">
            <h2>{intro.ask}</h2>
            <p>{intro.mean}</p>
            <dl>
              <div><dt>이번 공정에서는</dt><dd>{intro.job}</dd></div>
              <div><dt>왜 하나요</dt><dd>{intro.why}</dd></div>
              <div><dt>무엇이 되나요</dt><dd className="srFlow"><span>{intro.from}</span><Icon name="chevron-right" size={16} /><b>{intro.to}</b></dd></div>
            </dl>
            <details><summary>{intro.more[0]}<Icon name="chevron-down" size={16} /></summary><p>{intro.more[1]}</p></details>
          </div>
          <h2 id="sr-list">{topics ? '어떤 주제부터 볼까요?' : '어떤 단계부터 볼까요?'}</h2>
          <ol data-path="">
            {rows.map((r, i) => (
              <li key={r.id} data-next={(i === to && next >= 0) || undefined} data-past={r.done || undefined}>
                <button type="button" onClick={() => go(i)}>
                  <img src={`study/${id}-${r.id}.jpg`} alt="" width={96} height={60} />
                  <i>{i + 1}</i>
                  <span>
                    <b>{r.name}</b>
                    {r.line && <small>{r.line}</small>}
                    {/* 휴대폰에서는 자리가 좁아 소개 대신 이 글을 보여 줘요 */}
                    {r.done && !!r.again && <small data-again>다시 볼 문제 {r.again}개</small>}
                  </span>
                  {r.done && r.again ? (
                    <em data-done data-again>다시 볼 문제 {r.again}개</em>
                  ) : r.done ? (
                    <em data-done>
                      <Icon name="check-lg" size={16} />
                      {topics ? '끝냄' : <span className="sr-only">봤어요</span>}
                    </em>
                  ) : (
                    <em>{r.at ?? (r.min ? `약 ${r.min}분` : '')}</em>
                  )}
                  <Icon name="chevron-right" size={16} />
                </button>
              </li>
            ))}
          </ol>
        </section>
      </main>
    </StudyRoom>
  )
}
