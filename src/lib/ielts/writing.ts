// Tasks for practice in Writing. The figures are made up, and the mock exam has other topics.

export type Chart =
  | { kind: "lines"; unit: string; labels: string[]; lines: { name: string; values: number[] }[] }
  | { kind: "bars"; unit: string; labels: string[]; bars: { name: string; values: number[] }[] }
  | { kind: "shares"; labels: string[]; pies: { name: string; values: number[] }[] }
  | { kind: "table"; head: string[]; rows: string[][] };

export interface WritingTask {
  id: string;
  /** 0 for Task 1 and 1 for Task 2 */
  index: 0 | 1;
  title: string;
  text: string[];
  chart?: Chart;
  least: number;
  minutes: number;
}

const SUMMARISE = "Summarise the information by selecting and reporting the main features, and make comparisons where relevant.";
const EXAMPLES = "Give reasons for your answer and include any relevant examples from your own knowledge or experience.";
const TOPIC = "Write about the following topic:";

const first = (id: string, title: string, text: string, chart: Chart): WritingTask => ({ id, index: 0, title, text: [text, SUMMARISE], chart, least: 150, minutes: 20 });
const second = (id: string, title: string, ...text: string[]): WritingTask => ({ id, index: 1, title, text: [TOPIC, ...text, EXAMPLES], least: 250, minutes: 40 });

export const WRITING_TASKS: WritingTask[] = [
  first("clubs", "Sports clubs", "The graph below shows how many members three sports clubs in one city had between 2012 and 2024.", {
    kind: "lines",
    unit: "members",
    labels: ["2012", "2015", "2018", "2021", "2024"],
    lines: [
      { name: "Football", values: [900, 1000, 1050, 1000, 1100] },
      { name: "Swimming", values: [1200, 1050, 800, 500, 450] },
      { name: "Boxing", values: [150, 200, 450, 800, 1250] },
    ],
  }),
  first("spending", "Student spending", "The chart below shows how much students in three cities spent per month on four things in 2023.", {
    kind: "bars",
    unit: "euros",
    labels: ["Rent", "Food", "Transport", "Free time"],
    bars: [
      { name: "Riverton", values: [620, 240, 90, 150] },
      { name: "Oakport", values: [410, 230, 60, 180] },
      { name: "Lindau", values: [280, 210, 30, 120] },
    ],
  }),
  first("power", "Electricity", "The charts below show where the electricity of one country came from in 2003 and in 2023.", {
    kind: "shares",
    labels: ["Coal", "Gas", "Water", "Wind", "Sun"],
    pies: [
      { name: "2003", values: [52, 28, 17, 3, 0] },
      { name: "2023", values: [14, 31, 18, 22, 15] },
    ],
  }),
  first("sleep", "Working and sleeping", "The table below gives information about the working days of people in five jobs in one country.", {
    kind: "table",
    head: ["Job", "Hours of work", "Hours of sleep", "Happy with job"],
    rows: [
      ["Doctor", "10.5", "6.1", "71%"],
      ["Driver", "9.2", "6.6", "48%"],
      ["Teacher", "8.1", "7.0", "66%"],
      ["Programmer", "8.4", "7.2", "74%"],
      ["Farmer", "11.3", "7.1", "79%"],
    ],
  }),
  second("machines", "Machines and jobs", "In the future, many jobs that are done by people today will be done by machines and artificial intelligence.", "Is this a positive or a negative development?"),
  second("university", "What university is for", "Some people think that universities should only teach what students will need in their jobs. Others believe that knowledge has a value of its own.", "Discuss both these views and give your own opinion."),
  second("salaries", "Sports stars", "Famous sports people earn much more money than doctors and teachers.", "To what extent do you agree or disagree that this is fair?"),
  second("things", "Buying too much", "Many people today buy far more clothes and other things than they need.", "What are the reasons for this? What effects does it have?"),
  second("prison", "Crime", "Some people believe that longer prison sentences are the best way to reduce crime. Others think that there are better ways.", "Discuss both these views and give your own opinion."),
  second("later", "Starting a family later", "In many countries, people now marry and have children later than their parents did.", "Do the advantages of this outweigh the disadvantages?"),
];

/** What the examiner has to know, because it can't see the picture */
export function describeChart(chart: Chart): string {
  switch (chart.kind) {
    case "lines":
    case "bars": {
      const all = chart.kind === "lines" ? chart.lines : chart.bars;
      return `A ${chart.kind === "lines" ? "line graph" : "bar chart"} in ${chart.unit}. ${all.map(({ name, values }) => `${name}: ${values.map((value, i) => `${chart.labels[i]} ${value}`).join(", ")}`).join(". ")}.`;
    }
    case "shares":
      return `Charts of shares in per cent. ${chart.pies.map(({ name, values }) => `${name}: ${values.map((value, i) => `${chart.labels[i]} ${value}%`).join(", ")}`).join(". ")}.`;
    case "table":
      return `A table. ${[chart.head, ...chart.rows].map((row) => row.join(" | ")).join("; ")}.`;
  }
}
