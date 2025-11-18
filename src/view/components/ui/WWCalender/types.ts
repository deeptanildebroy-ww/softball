export interface EventData {
  date: string;
  time?: string;
  data: any;
}

export interface CalendarData {
  day?: string;
  month: number;
  year: number;
  weekIndex: number;
  isToday?: boolean;
  isInRange?: boolean;
  data?: any[];
  time?: string;
  prevCount?: number;
  prevColor?: string;
  frontCount?: number;
  frontColor?: string;
  isClick?: boolean;
}

export interface TimeObject {
  t: number;
  ap: string;
  ts: string;
}

export interface CalendarViewData {
  months: string[];
  weekdays: string[];
  fWeekView?: string[];
  view: CalendarData[][] | CalendarData[];
  currentMonth: string;
  CurrentYear: number;
  weekView?: CalendarData[];
  headerStr?: string;
  timeObj: TimeObject[];
}

export interface DateData {
  dateDay: number;
  weekDay: number;
  fullYear: number;
  hour: number;
  milliSecond: number;
  minute: number;
  month: number;
  second: number;
  time: number;
}

export interface RangeSelectedData {
  date: string;
  description?: string;
  [key: string]: any;
}

export type CalenderViewType = "D" | "W" | "M" | "all";