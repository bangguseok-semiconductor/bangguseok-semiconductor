import { Sources, Wrap, useTop } from './EtchLab.tsx'
import { sheet, sheetNote } from './field.ts'
/* 한 장 정리: 면접 전에 다시 보는 비교표와, 말로 설명해 보기 */
export function Sheet({ text, write }: { text: string; write: (s: string) => void }) {
  return (
    <div className="etSheet" ref={useTop<HTMLDivElement>()}>
      <small>한 장 정리</small>
      <h3>언제 무엇을 쓸까요?</h3>
      <p>지금까지 배운 선택을 한 장에 모았어요. 면접 전에는 이 장만 다시 봐도 돼요.</p>
      <table>
        <tbody>
          {sheet.map((r) => (
            <tr key={r.pick}>
              <th scope="row">{r.pick}</th>
              {r.rows.map(([name, when]) => (
                <td key={name}>
                  <b>{name}</b>
                  <span>{when}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="etWord">{sheetNote}</p>
      <Wrap text={text} write={write} />
      <Sources />
    </div>
  )
}
