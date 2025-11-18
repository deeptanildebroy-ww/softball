import { CalendarData, CalendarViewData } from "./types";

// function.ts
export function modifyMonthData(
  data: CalendarViewData,
  cellkey?: number,
  selectKey?: number
): CalendarViewData {
  if (Array.isArray(data.view) && Array.isArray(data.view[0])) {
    const view = data.view as CalendarData[][];
    for (let i = 0; i < view.length; i++) {
      for (let j = 0; j < view[i].length; j++) {
        if (cellkey !== undefined && selectKey !== undefined) {
          if (cellkey === i && selectKey === j) {
            view[i][j].isClick = true;
          } else {
            view[i][j].isClick = false;
          }
        } else {
          view[i][j].isClick = false;
        }
      }
    }
  }
  return data;
}

export function modWeekData(data: CalendarViewData): CalendarViewData {
  const view = data.view;
  if (Array.isArray(view) && Array.isArray(view[0])) {
    const weekView = view as CalendarData[][];
    for (let i = 0; i < weekView.length; i++) {
      if (weekView[i]) {
        for (let j = 0; j < weekView[i].length; j++) {
          if (weekView[i][j].data) {
            let prevCount = 0;
            let prevColor = "#FFFFFF";
            let frontCount = 0;
            let frontColor = "#FFFFFF";
            
            for (let k = 0; k < weekView[i][j].data!.length; k++) {
              if (weekView[i][j].data![k].positionCheck === 0) {
                prevCount = prevCount + 1;
                prevColor = weekView[i][j].data![k].color;
              }
              if (weekView[i][j].data![k].positionCheck === 1) {
                frontCount = frontCount + 1;
                frontColor = weekView[i][j].data![k].color;
              }
            }
            weekView[i][j].prevCount = prevCount;
            weekView[i][j].prevColor = prevColor;
            weekView[i][j].frontCount = frontCount;
            weekView[i][j].frontColor = frontColor;
          }
        }
      }
    }
    data.view = weekView;
  }
  return data;
}

export function modDayData(data: CalendarViewData): CalendarViewData {
  const view = data.view;
  if (Array.isArray(view) && !Array.isArray(view[0])) {
    const dayView = view as CalendarData[];
    for (let i = 0; i < dayView.length; i++) {
      if (dayView[i].data) {
        let prevCount = 0;
        let prevColor = "#FFFFFF";
        let frontCount = 0;
        let frontColor = "#FFFFFF";
        
        for (let k = 0; k < dayView[i].data!.length; k++) {
          if (dayView[i].data![k].positionCheck === 0) {
            prevCount = prevCount + 1;
            prevColor = dayView[i].data![k].color;
          }
          if (dayView[i].data![k].positionCheck === 1) {
            frontCount = frontCount + 1;
            frontColor = dayView[i].data![k].color;
          }
        }
        dayView[i].prevCount = prevCount;
        dayView[i].prevColor = prevColor;
        dayView[i].frontCount = frontCount;
        dayView[i].frontColor = frontColor;
      }
    }
    data.view = dayView;
  }
  return data;
}