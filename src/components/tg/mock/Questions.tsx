import { Fragment } from "react";
import { ANSWER_LENGTH, isAsked, toLetter, type MockAnswers, type MockGroup, type MockItem } from "@/lib/mock";

/** Where a question stands on the page */
export const toPlace = (id: string) => `mk-${id}`;

type NumberedGroup = { group: MockGroup; from: number; to: number };
interface Common {
  /** Of the paper: "L" or "R" */
  letter: "L" | "R";
  answers: MockAnswers;
  onAnswer: (answers: MockAnswers) => void;
  /** The student is working on this question */
  onTouch: (number: number) => void;
}

const range = (from: number, to: number) => (from === to ? `Question ${from}` : `Questions ${from}–${to}`);

/** The questions of one part, in groups as they stand on the paper */
export default function Questions({ groups, ...common }: { groups: NumberedGroup[] } & Common) {
  return (
    <>
      {groups.map((numbered) => (
        <Group key={numbered.from} {...numbered} {...common} />
      ))}
    </>
  );
}

function Group({ group, from, to, ...common }: NumberedGroup & Common) {
  const { kind, task, title, choices, isRoman, picture, pictureText, items } = group;
  let next = from;
  return (
    <section className="mk-group">
      <h2>{range(from, to)}</h2>
      {task.map((line) => (
        <p key={line} className="mk-task">
          <Rule text={line} />
        </p>
      ))}
      {picture && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={picture} alt={pictureText} className="mk-picture" />
      )}
      {kind === "list" && choices!.some(Boolean) && (
        <div className="mk-box">
          {title && <h3>{title}</h3>}
          <ol>
            {choices!.map((choice, i) => (
              <li key={choice}>
                <b>{toLetter(i, isRoman)}</b> {choice}
              </li>
            ))}
          </ol>
        </div>
      )}
      {title && kind !== "list" && <h3>{title}</h3>}
      {kind === "two" ? (
        <Two item={items[0]} from={from} {...common} />
      ) : (
        <ul className={kind === "gap" ? "mk-notes" : "mk-items"}>
          {items.map((item, i) => {
            if (!isAsked(kind, item)) {
              const isHeading = item.ask.startsWith("# ");
              return (
                <li key={i} className={isHeading ? "mk-heading" : "mk-line"}>
                  {isHeading ? item.ask.slice(2) : item.ask}
                </li>
              );
            }
            const number = next++;
            return kind === "gap" ? (
              <Gap key={i} ask={item.ask} number={number} {...common} />
            ) : (
              <Choice key={i} group={group} item={item} number={number} {...common} />
            );
          })}
        </ul>
      )}
    </section>
  );
}

/** Capital letters in a task are what has to be watched, such as ONE WORD ONLY */
const Rule = ({ text }: { text: string }) => (
  <>
    {text.split(/(\b[A-Z]{2,}(?:[ /]+[A-Z]{1,})*\b)/).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : <Fragment key={i}>{part}</Fragment>))}
  </>
);

type One = { number: number } & Common;

/** Words that are missing. The field stands where they belong */
function Gap({ ask, number, letter, answers, onAnswer, onTouch }: { ask: string } & One) {
  const id = letter + number;
  const [before, after] = ask.split("___");
  return (
    <li id={toPlace(id)} className="mk-line">
      {before}
      <span className="mk-gap">
        <input
          type="text"
          value={answers[id] ?? ""}
          onChange={(event) => onAnswer({ [id]: event.target.value })}
          // The keyboard covers the lower half of a phone
          onFocus={({ currentTarget }) => {
            onTouch(number);
            setTimeout(() => currentTarget?.scrollIntoView({ block: "center" }), 350);
          }}
          onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
          placeholder={String(number)}
          aria-label={`Question ${number}`}
          enterKeyHint="done"
          maxLength={ANSWER_LENGTH}
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
        />
      </span>
      {after}
    </li>
  );
}

/** One answer of a few. A second tap takes it back */
function Choice({ group, item, number, letter, answers, onAnswer, onTouch }: { group: MockGroup; item: MockItem } & One) {
  const { kind, choices, isRoman } = group;
  const id = letter + number;
  const answer = answers[id] ?? "";
  const pick = (value: string) => ({
    type: "button" as const,
    role: "radio",
    "aria-checked": answer === value,
    onClick: () => {
      onTouch(number);
      onAnswer({ [id]: answer === value ? "" : value });
    },
  });
  return (
    <li id={toPlace(id)}>
      <p className="mk-ask">
        <b>{number}</b>
        <span>{item.ask}</span>
      </p>
      <div role="radiogroup" aria-label={`Question ${number}`} className={kind === "list" ? "mk-letters" : "mk-options"}>
        {kind === "list"
          ? choices!.map((choice, i) => {
              const value = toLetter(i, isRoman);
              return (
                <button key={value} {...pick(value)} aria-label={choice ? `${value}: ${choice}` : value}>
                  {value}
                </button>
              );
            })
          : (kind === "say" ? choices! : item.options!).map((option, i) => (
              <button key={option} {...pick(kind === "say" ? option : toLetter(i))}>
                <i aria-hidden />
                {kind === "pick" && <b>{toLetter(i)}</b>}
                <span>{option}</span>
              </button>
            ))}
      </div>
    </li>
  );
}

/** Two letters of five, for two questions. Their order does not matter */
function Two({ item, from, letter, answers, onAnswer, onTouch }: { item: MockItem; from: number } & Common) {
  const ids = [letter + from, letter + (from + 1)];
  const picked = ids.map((id) => answers[id]).filter(Boolean);
  const toggle = (value: string) => {
    onTouch(from);
    const now = picked.includes(value) ? picked.filter((one) => one !== value) : [...picked, value].sort();
    if (now.length <= 2) onAnswer({ [ids[0]]: now[0] ?? "", [ids[1]]: now[1] ?? "" });
  };
  return (
    <div id={toPlace(ids[0])}>
      <p className="mk-ask" id={toPlace(ids[1])}>
        <b>
          {from}–{from + 1}
        </b>
        <span>{item.ask}</span>
      </p>
      <div role="group" aria-label={range(from, from + 1)} className="mk-options">
        {item.options!.map((option, i) => {
          const value = toLetter(i);
          const isPicked = picked.includes(value);
          return (
            <button key={value} type="button" role="checkbox" aria-checked={isPicked} disabled={!isPicked && picked.length === 2} onClick={() => toggle(value)}>
              <i aria-hidden />
              <b>{value}</b>
              <span>{option}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
