import React, { useEffect, useState, useRef } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  Dimensions,
  Pressable
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { CalendarData, CalendarViewData, CalenderViewType, EventData, RangeSelectedData } from './types';
import Mcalendar from './calendar';
import { modDayData, modWeekData } from './function';
import { WWImage, WWText, WWView } from '../../atoms';
import styles from './style';

const windowWidth = Dimensions.get('window').width;
const BACK_ARROW = require("./icons/left_arrow.png");
const FONT_ARROW = require("./icons/right_arrow.png");

const WHITE_SMOKE = '#F8F8F8';
const PURE_BLACK = '#000000';
const PURE_WHITE = '#FFFFFF';
const SELECT_LINNER_GRADIENT_COLOR = ['#006087', '#068cc2'];
const UNSELECT_LINNER_GRADIENT_COLOR = ['#FFFFFF', '#FFFFFF'];
const CURRENT_LINNER_GRADIENT_COLOR = ['#05ed28', '#5ae06e'];
const BORDER_WIDTH = 0.4;
const SELECT_BORDER_COLOR = '#005d83';
const RANGE_SELECTED_COLOR = '#e6f3f8';

interface CalendarSchedulerProps {
  boldFont?: string;
  lightFont?: string;
  data?: EventData[];
  onClickValue?: (data: any) => void;
  isDisabled?: boolean;
  isHidden?: boolean;
  showCurrentDate?: boolean;
  rangeSelectedData?: RangeSelectedData[];
  calenderViewType?: CalenderViewType
}

const obj = new Mcalendar();

const WWCalendar: React.FC<CalendarSchedulerProps> = ({
  boldFont = '',
  lightFont = '',
  data = [],
  onClickValue = () => { },
  isDisabled = false,
  isHidden = false,
  showCurrentDate = true,
  rangeSelectedData = [],
  calenderViewType = "M"
}) => {

  if (isHidden) return null;

  const [calenderData, setCalenderData] = useState<CalendarViewData>({} as CalendarViewData);
  const [calenderView, setCalenderView] = useState<CalenderViewType>(
    calenderViewType && calenderViewType !== "all" ? calenderViewType : "M"
  );
  const [loader, setLoader] = useState<boolean>(true);
  const [selectDateInfo, setSelectDateInfo] = useState<any>({});
  const [selectDateInfoAllDay, setSelectDateInfoAllDay] = useState<any>({});
  const [rangeDates, setRangeDates] = useState<Set<string>>(new Set());
  const hasNavigatedToCurrent = useRef(false);

  // Initialize calendar on mount
  useEffect(() => {
    calculateMapView();
  }, []);

  // Update events when data changes
  useEffect(() => {
    if (data && data.length > 0) {
      obj.setEventsDetails(data);
      updateCurrentView();
    }
  }, [data]);

  // Process range selected data
  useEffect(() => {
    console.log('Range Selected Data:', rangeSelectedData);
    if (rangeSelectedData && rangeSelectedData.length > 0) {
      const dateSet = new Set(rangeSelectedData.map(item => {
        // Ensure proper date format YYYY-MM-DD
        const normalized = normalizeDate(item.date);
        console.log('Normalized date:', normalized);
        return normalized;
      }));
      setRangeDates(dateSet);
      console.log('Date Set:', Array.from(dateSet));
    } else {
      setRangeDates(new Set());
    }
  }, []);

  // Navigate to current date when showCurrentDate is true
  useEffect(() => {
    if (showCurrentDate && Object.keys(calenderData).length > 0 && !hasNavigatedToCurrent.current) {
      console.log('Navigating to current date');
      hasNavigatedToCurrent.current = true;
      navigateToCurrentDate();
    }
  }, [showCurrentDate, calenderData]);

  // Reset navigation flag when showCurrentDate changes
  useEffect(() => {
    if (!showCurrentDate) {
      hasNavigatedToCurrent.current = false;
    }
  }, [showCurrentDate]);

  const normalizeDate = (dateStr: string): string => {
    // Handle different date formats and ensure YYYY-MM-DD
    const date = new Date(dateStr);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const navigateToCurrentDate = () => {
    console.log('Navigate to current date called');
    const currentDate = new Date();
    obj.setFullDate(currentDate);
    updateCurrentView();
  };

  const updateCurrentView = () => {
    if (calenderView === "M") {
      setCalenderData(obj.getMonthView());
    } else if (calenderView === "W") {
      setCalenderData(modWeekData(obj.getWeekView()));
    } else if (calenderView === "D") {
      setCalenderData(modDayData(obj.getDayView()));
    }
  };

  const isDateInRange = (year: number, month: number, day: string): boolean => {
    // Ensure consistent date format
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${day.padStart(2, '0')}`;
    const inRange = rangeDates.has(dateStr);
    if (inRange) {
      console.log('Date in range:', dateStr);
    }
    return inRange;
  };

  const changeView = (viewName: CalenderViewType) => {
    setLoader(true);
    obj.changeView(viewName);
    setCalenderView(viewName);
    if (viewName === "M") {
      setCalenderData(obj.getMonthView());
    } else if (viewName === "W") {
      setCalenderData(modWeekData(obj.getWeekView()));
    } else if (viewName === "D") {
      setCalenderData(modDayData(obj.getDayView()));
    }
    clearSelectedData();
    sendDataToParent([]);
    setLoader(false);
  };

  const calculateMapView = () => {
    setLoader(true);
    obj.setEventsDetails(data);

    if (calenderView === "M") {
      setCalenderData(obj.getMonthView());
    } else if (calenderView === "W") {
      setCalenderData(modWeekData(obj.getWeekView()));
    } else if (calenderView === "D") {
      setCalenderData(modDayData(obj.getDayView()));
    }

    clearSelectedData();
    setLoader(false);
  };

  const onPrev = () => {
    setLoader(true);
    if (calenderView === "M") {
      obj.changePrevMonth();
      setCalenderData(obj.getMonthView());
    } else if (calenderView === "W") {
      obj.changePrevWeek();
      setCalenderData(modWeekData(obj.getWeekView()));
    } else if (calenderView === "D") {
      obj.changePrevDay();
      setCalenderData(modDayData(obj.getDayView()));
    }
    clearSelectedData();
    setLoader(false);
  };

  const onFont = () => {
    setLoader(true);
    if (calenderView === "M") {
      obj.changeNextMonth();
      setCalenderData(obj.getMonthView());
    } else if (calenderView === "W") {
      obj.changeNextWeek();
      setCalenderData(modWeekData(obj.getWeekView()));
    } else if (calenderView === "D") {
      obj.changeNextDay();
      setCalenderData(modDayData(obj.getDayView()));
    }
    clearSelectedData();
    setSelectDateInfo({});
    setLoader(false);
  };

  const clearSelectedData = (type?: string) => {
    if (type === "all") {
      setSelectDateInfoAllDay({});
    } else if (type === "select") {
      setSelectDateInfo({});
    } else {
      setSelectDateInfoAllDay({});
      setSelectDateInfo({});
    }
  };

  const sendDataToParent = (data: any) => {
    onClickValue(data);
  };

  const onDateSelect = (data: CalendarData, celkey: number, weekKey: number) => {
    setLoader(true);
    setSelectDateInfo({ ...data, "mainKey": celkey, "subKey": weekKey });
    clearSelectedData('all');
    sendDataToParent(data);
    setLoader(false);
  };

  const onWeekTimeSelect = async (mainItem: any, item: CalendarData, k: number, key: number, interval: string) => {
    setLoader(true);
    setSelectDateInfo({ ...mainItem, ...item, "mainKey": k, "subKey": key, "interval": interval });
    clearSelectedData('all');
    sendDataToParent({ ...mainItem, ...item, "interval": interval });
    setLoader(false);
  };

  const allDaySelectSection = async (item: CalendarData, key: number) => {
    setLoader(true);
    setSelectDateInfoAllDay({ ...item, "mainKey": key });
    clearSelectedData('select');
    sendDataToParent(item);
    setLoader(false);
  };

  const dayAllTimesSelect = async (data: CalendarData) => {
    setLoader(true);
    setSelectDateInfoAllDay({ ...data });
    clearSelectedData('select');
    sendDataToParent(data);
    setLoader(false);
  };

  const timeSelectFromDay = async (data: CalendarData, key: number, interval: string) => {
    setLoader(true);
    setSelectDateInfo({ ...data, "mainKey": key, "interval": interval });
    clearSelectedData('all');
    sendDataToParent({ ...data, "interval": interval });
    setLoader(false);
  };
  return (
    <WWView>
      {loader ?
        <ActivityIndicator size="large" color='#afb2b1' />
        :
        <React.Fragment>
          <WWView style={{ width: windowWidth, flexDirection: 'row' }}>
            <WWView style={{ width: '5%' }} />
            {(calenderViewType === "all" || calenderViewType === "D") && <Pressable style={{ width: '5%', alignItems: 'center' }} onPress={() => changeView("D")}>
              <WWText style={[{ paddingTop: 10, paddingBottom: 10, color: PURE_BLACK, fontSize: 14, fontFamily: boldFont }, calenderView === "D" ? { color: '#005d83', fontWeight: '700', textDecorationLine: 'underline' } : {}]}>D</WWText>
            </Pressable>}
            {(calenderViewType === "all" || calenderViewType === "W") && <Pressable style={{ width: '5%', alignItems: 'center' }} onPress={() => changeView("W")}>
              <WWText style={[{ paddingTop: 10, paddingBottom: 10, color: PURE_BLACK, fontSize: 14, fontFamily: boldFont }, calenderView === "W" ? { color: '#005d83', fontWeight: '700', textDecorationLine: 'underline' } : {}]}>W</WWText>
            </Pressable>}
            {(calenderViewType === "all" || calenderViewType === "M") && <Pressable style={{ width: '5%', alignItems: 'center' }} onPress={() => changeView("M")}>
              <WWText style={[{ paddingTop: 10, paddingBottom: 10, color: PURE_BLACK, fontSize: 14, fontFamily: boldFont }, calenderView === "M" ? { color: '#005d83', fontWeight: '700', textDecorationLine: 'underline' } : {}]}>M</WWText>
            </Pressable>}
            <WWView style={{ width: '80%' }} />
          </WWView>

          <WWView style={{ width: windowWidth, borderWidth: BORDER_WIDTH, borderColor: 'gray', backgroundColor: '#fbfbfb', flexDirection: 'row' }}>
            <Pressable
              style={{ width: '15%', alignItems: 'center', justifyContent: 'center' }}
              onPress={() => onPrev()}
            >
              <WWImage resizeMode='contain' source={BACK_ARROW} style={{ height: 15, width: 15 }} />
            </Pressable>
            <WWView style={{ width: '70%', alignItems: 'center' }}>
              {calenderView === "M" ?
                <WWText style={{ paddingTop: 10, paddingBottom: 10, fontSize: 17, color: PURE_BLACK, fontFamily: lightFont }}>
                  {calenderData.currentMonth}<WWText style={{ paddingTop: 10, paddingBottom: 10, fontSize: 17, fontFamily: boldFont }}>{" " + calenderData.CurrentYear}</WWText>
                </WWText>
                :
                <React.Fragment>
                  {calenderView === "W" ?
                    <WWText style={{ paddingTop: 10, paddingBottom: 10, fontSize: 17, color: PURE_BLACK, fontFamily: lightFont }}>{calenderData.headerStr}</WWText>
                    :
                    <WWText style={{ paddingTop: 10, paddingBottom: 10, fontSize: 17, color: PURE_BLACK, fontFamily: lightFont }}>
                      {calenderData.headerStr},<WWText style={{ paddingTop: 10, paddingBottom: 10, fontSize: 17, fontFamily: boldFont }}>{" " + calenderData.CurrentYear}</WWText>
                    </WWText>
                  }
                </React.Fragment>
              }
            </WWView>
            <Pressable
              style={{ width: '15%', alignItems: 'center', justifyContent: 'center' }}
              onPress={() => onFont()}
            >
              <WWImage resizeMode='contain' source={FONT_ARROW} style={{ height: 15, width: 15 }} />
            </Pressable>
          </WWView>

          {calenderView === "M" ?
            <WWView style={{ width: '100%' }}>
              <WWView style={{ flexDirection: 'row', marginTop: 2 }}>
                {calenderData.weekdays && calenderData.weekdays.map((item, key) => (
                  <WWView style={[styles.touchView, { backgroundColor: PURE_WHITE, width: '14.22%', borderColor: WHITE_SMOKE, borderWidth: BORDER_WIDTH }]} key={key}>
                    <WWText style={{ color: PURE_BLACK, fontFamily: boldFont }}>{item}</WWText>
                  </WWView>
                ))}
              </WWView>
              {Array.isArray(calenderData.view) && (calenderData.view as CalendarData[][]).map((calItem, calKey) => (
                <WWView style={{ flexDirection: 'row', marginTop: 2 }} key={calKey}>
                  {calItem.map((weekItem, weekKey) => (
                    <React.Fragment key={weekKey}>
                      {weekItem.day ?
                        <Pressable
                          disabled={isDisabled}
                          style={{ width: '14.22%' }}
                          onPress={() => onDateSelect(weekItem, calKey, weekKey)}
                        >
                          <LinearGradient
                            start={{ x: 0.0, y: 0.25 }}
                            end={{ x: BORDER_WIDTH, y: 1.0 }}
                            locations={[0.3, 1]}
                            colors={Object.keys(selectDateInfo).length > 0 && selectDateInfo.mainKey === calKey && selectDateInfo.subKey === weekKey ? SELECT_LINNER_GRADIENT_COLOR : (showCurrentDate && weekItem.isToday) ? CURRENT_LINNER_GRADIENT_COLOR : UNSELECT_LINNER_GRADIENT_COLOR}
                            style={[
                              styles.touchView,
                              isDateInRange(weekItem.year, weekItem.month, weekItem.day) ? { backgroundColor: RANGE_SELECTED_COLOR } : {}
                            ]}
                          >
                            <WWText style={[
                              styles.dateText,
                              { fontFamily: boldFont },
                              Object.keys(selectDateInfo).length > 0 && selectDateInfo.mainKey === calKey && selectDateInfo.subKey === weekKey || (showCurrentDate && weekItem.isToday) ? { color: PURE_WHITE } : { color: PURE_BLACK }
                            ]}>
                              {weekItem.day}
                            </WWText>
                            {Object.keys(selectDateInfo).length > 0 && selectDateInfo.mainKey === calKey && selectDateInfo.subKey === weekKey || (showCurrentDate && weekItem.isToday) ?
                              <WWText style={[styles.dateNameText, { fontFamily: lightFont }]}>{calenderData.fWeekView && calenderData.fWeekView[weekItem.weekIndex]}</WWText> :
                              <React.Fragment>
                                {Array.isArray(weekItem.data) && weekItem.data.length > 0 ?
                                  <WWView style={{ flexDirection: 'row' }}>
                                    {weekItem.data.map((statItem, statKey) => (
                                      <React.Fragment key={statKey}>
                                        {statKey < 5 ?
                                          <WWView style={[{ height: 5, width: 5, backgroundColor: statItem.color, alignSelf: 'center', borderRadius: 10 }, weekItem.data && weekItem.data.length > 0 && statKey > 0 ? { marginLeft: 2 } : {}]} /> :
                                          null
                                        }
                                      </React.Fragment>
                                    ))}
                                  </WWView> :
                                  null
                                }
                              </React.Fragment>
                            }
                          </LinearGradient>
                        </Pressable> :
                        <WWView style={[styles.touchView, { backgroundColor: PURE_WHITE, width: '14.22%', borderWidth: 0 }]} />
                      }
                    </React.Fragment>
                  ))}
                </WWView>
              ))}
            </WWView> :
            <React.Fragment>
              {calenderView === "W" ?
                <React.Fragment>
                  <WWView style={{ flexDirection: 'row', marginTop: 2 }}>
                    <WWView style={[styles.touchView, { backgroundColor: PURE_WHITE, flex: 1 }]}>
                      <WWText style={{ color: PURE_BLACK }}> </WWText>
                    </WWView>
                    {calenderData.weekView && calenderData.weekView.map((item, key) => (
                      <WWView style={[styles.touchView, { backgroundColor: PURE_WHITE, flex: 1, borderColor: WHITE_SMOKE, borderWidth: BORDER_WIDTH }]} key={key}>
                        <WWText style={{ color: PURE_BLACK, textAlign: 'center', fontFamily: lightFont }}>{calenderData.weekdays[item.weekIndex]} {"\n"} {item.month}/{item.day} </WWText>
                      </WWView>
                    ))}
                  </WWView>

                  <WWView style={{ flexDirection: 'row', marginBottom: 2 }}>
                    <WWView style={{ width: '12.5%', justifyContent: 'center', alignItems: 'center', borderColor: WHITE_SMOKE, borderWidth: BORDER_WIDTH, height: 30 }}>
                      <WWText style={{ color: PURE_BLACK, fontSize: 13, fontFamily: lightFont }}>All-Day</WWText>
                    </WWView>
                    <WWView style={{ width: '87.5%', flexDirection: 'row' }}>
                      {Array.isArray(calenderData.view) && Array.isArray(calenderData.view[0]) && (calenderData.view as CalendarData[][])[0].map((item, key) => (
                        <Pressable
                          disabled={isDisabled}
                          key={key}
                          style={[
                            { flexDirection: 'column', width: '14.22%', borderWidth: BORDER_WIDTH, minHeight: 30 },
                            Object.keys(selectDateInfoAllDay).length > 0 && selectDateInfoAllDay.mainKey === key ? { borderColor: SELECT_BORDER_COLOR } : { borderColor: WHITE_SMOKE }
                          ]}
                          onPress={() => allDaySelectSection(item, key)}
                        >
                          {item.data && item.data.length > 0 ?
                            <React.Fragment>
                              <WWView style={{ backgroundColor: item.data[0].color, height: 10, width: '100%', borderRadius: 10, paddingLeft: 5, paddingRight: 5, justifyContent: 'center', marginTop: 1 }}>
                                <WWText style={{ color: PURE_WHITE, fontSize: 9 }} numberOfLines={1}></WWText>
                              </WWView>
                              {item.data.length > 1 ?
                                <WWText style={{ color: PURE_BLACK, fontSize: 8 }} numberOfLines={1}>more...</WWText> :
                                null
                              }
                            </React.Fragment> :
                            null
                          }
                        </Pressable>
                      ))}
                    </WWView>
                  </WWView>

                  <ScrollView
                    style={{ maxHeight: 300 }}
                    nestedScrollEnabled={true}
                    keyboardShouldPersistTaps="handled"
                  >
                    {calenderData.timeObj && calenderData.timeObj.map((i, k) => (
                      <WWView key={k} style={{ flexDirection: 'row', flex: 1 }}>
                        <WWView style={{ width: '12.5%' }}>
                          <WWView style={{ flex: 0.2 }}>
                            <WWView style={{ width: '100%', borderColor: WHITE_SMOKE, borderWidth: BORDER_WIDTH, justifyContent: 'center', alignItems: 'center', height: 30 }}>
                              <WWText style={{ color: PURE_BLACK, textAlign: 'center', fontFamily: lightFont }}>{i.ts + " " + i.ap}</WWText>
                            </WWView>
                            <WWView style={{ width: '100%', borderColor: WHITE_SMOKE, borderWidth: BORDER_WIDTH, justifyContent: 'center', alignItems: 'center', height: 30 }}>
                            </WWView>
                          </WWView>
                        </WWView>
                        <WWView style={{ width: '87.5%', flexDirection: 'row' }}>
                          {Array.isArray(calenderData.view) && Array.isArray(calenderData.view[k + 1]) && (calenderData.view as CalendarData[][])[k + 1].map((item, key) => (
                            <WWView key={key} style={{ flexDirection: 'column', width: '14.22%' }}>
                              <Pressable
                                disabled={isDisabled}
                                style={[
                                  { width: '100%', borderWidth: BORDER_WIDTH, minHeight: 30 },
                                  Object.keys(selectDateInfo).length > 0 && selectDateInfo.mainKey === k && selectDateInfo.subKey === key && selectDateInfo.interval === '1st' ? { borderColor: SELECT_BORDER_COLOR } : { borderColor: WHITE_SMOKE }
                                ]}
                                onPress={() => onWeekTimeSelect(i, item, k, key, "1st")}
                              >
                                {item.data && item.prevCount && item.prevCount > 0 ?
                                  <React.Fragment>
                                    <WWView style={{ backgroundColor: item.prevColor, height: 10, width: '100%', borderRadius: 10, paddingLeft: 5, paddingRight: 5, justifyContent: 'center', marginTop: 1 }}>
                                      <WWText style={{ color: PURE_WHITE, fontSize: 9 }} numberOfLines={1}></WWText>
                                    </WWView>
                                    {item.prevCount > 1 ?
                                      <WWText style={{ color: PURE_BLACK, fontSize: 8 }} numberOfLines={1}>more...</WWText> :
                                      null
                                    }
                                  </React.Fragment> :
                                  null
                                }
                              </Pressable>
                              <Pressable
                                disabled={isDisabled}
                                style={[
                                  { width: '100%', borderWidth: BORDER_WIDTH, minHeight: 30 },
                                  Object.keys(selectDateInfo).length > 0 && selectDateInfo.mainKey === k && selectDateInfo.subKey === key && selectDateInfo.interval === '2nd' ? { borderColor: SELECT_BORDER_COLOR } : { borderColor: WHITE_SMOKE }
                                ]}
                                onPress={() => onWeekTimeSelect(i, item, k, key, "2nd")}
                              >
                                {item.data && item.frontCount && item.frontCount > 0 ?
                                  <React.Fragment>
                                    <WWView style={{ backgroundColor: item.frontColor, height: 10, width: '100%', borderRadius: 10, paddingLeft: 5, paddingRight: 5, justifyContent: 'center', marginTop: 1 }}>
                                      <WWText style={{ color: PURE_WHITE, fontSize: 9 }} numberOfLines={1}></WWText>
                                    </WWView>
                                    {item.frontCount > 1 ?
                                      <WWText style={{ color: PURE_BLACK, fontSize: 8 }} numberOfLines={1}>more...</WWText> :
                                      null
                                    }
                                  </React.Fragment> :
                                  null
                                }
                              </Pressable>
                            </WWView>
                          ))}
                        </WWView>
                      </WWView>
                    ))}
                  </ScrollView>
                </React.Fragment> :

                <React.Fragment>
                  <WWView style={{ flexDirection: 'row' }}>
                    <WWView style={{ width: '12.5%', justifyContent: 'center', alignItems: 'center', borderColor: WHITE_SMOKE, borderWidth: BORDER_WIDTH, height: 40 }}>
                      <WWText style={{ color: PURE_BLACK, fontSize: 13, fontFamily: lightFont }}>All-Times</WWText>
                    </WWView>
                    <WWView style={{ width: '87.5%' }}>
                      {Array.isArray(calenderData.view) && !Array.isArray(calenderData.view[0]) && (calenderData.view as CalendarData[])[0].data && (calenderData.view as CalendarData[])[0].data!.length > 0 ?
                        <Pressable
                          disabled={isDisabled}
                          style={[
                            { width: '100%', borderWidth: BORDER_WIDTH, height: 40 },
                            Object.keys(selectDateInfoAllDay).length > 0 ? { borderColor: SELECT_BORDER_COLOR } : { borderColor: WHITE_SMOKE }
                          ]}
                          onPress={() => dayAllTimesSelect((calenderData.view as CalendarData[])[0])}
                        >
                          <WWView style={{ backgroundColor: (calenderData.view as CalendarData[])[0].data![0].color, height: 10, width: '100%', borderRadius: 10, paddingLeft: 5, paddingRight: 5, justifyContent: 'center', marginTop: 1 }}>
                            <WWText style={{ color: PURE_WHITE, fontSize: 9 }} numberOfLines={1}></WWText>
                          </WWView>
                          {(calenderData.view as CalendarData[])[0].data!.length > 1 ?
                            <WWText style={{ color: PURE_BLACK, fontSize: 8 }} numberOfLines={1}>more...</WWText> :
                            null
                          }
                        </Pressable> :
                        <WWView style={{ width: '100%', borderWidth: BORDER_WIDTH, height: 40, borderColor: WHITE_SMOKE }} />
                      }
                    </WWView>
                  </WWView>

                  <ScrollView
                    style={{ maxHeight: 300, marginTop: 2 }}
                    nestedScrollEnabled={true}
                    keyboardShouldPersistTaps="handled"
                  >
                    <WWView style={{ flexDirection: 'row' }}>
                      <WWView style={{ width: '12.5%' }}>
                        {calenderData.timeObj && calenderData.timeObj.map((i, k) => (
                          <React.Fragment key={k}>
                            <WWView style={{ borderColor: WHITE_SMOKE, borderWidth: BORDER_WIDTH, height: 25, justifyContent: 'center', alignItems: 'center' }}>
                              <WWText style={{ color: PURE_BLACK, fontFamily: lightFont }}>{i.ts} {i.ap}</WWText>
                            </WWView>
                            <WWView style={{ borderColor: WHITE_SMOKE, borderWidth: BORDER_WIDTH, height: 25, justifyContent: 'center', alignItems: 'center' }}>
                            </WWView>
                          </React.Fragment>
                        ))}
                      </WWView>
                      <WWView style={{ width: '87.5%' }}>
                        {Array.isArray(calenderData.view) && !Array.isArray(calenderData.view[0]) && (calenderData.view as CalendarData[]).map((timeItem, timeKey) => (
                          <React.Fragment key={timeKey}>
                            {timeKey > 0 ?
                              <React.Fragment>
                                {timeItem.data ?
                                  <React.Fragment>
                                    <Pressable
                                      disabled={isDisabled}
                                      style={[
                                        { width: '100%', borderWidth: BORDER_WIDTH, height: 25, justifyContent: 'center' },
                                        Object.keys(selectDateInfo).length > 0 && selectDateInfo.mainKey === timeKey && selectDateInfo.interval === '1st' ? { borderColor: SELECT_BORDER_COLOR } : { borderColor: WHITE_SMOKE }
                                      ]}
                                      onPress={() => timeSelectFromDay(timeItem, timeKey, "1st")}
                                    >
                                      {timeItem.prevCount && timeItem.prevCount > 0 ?
                                        <React.Fragment>
                                          <WWView style={{ backgroundColor: timeItem.prevColor, height: 10, width: '100%', borderRadius: 10, paddingLeft: 5, paddingRight: 5, justifyContent: 'center', marginTop: 1 }}>
                                            <WWText style={{ color: PURE_WHITE, fontSize: 9 }} numberOfLines={1}></WWText>
                                          </WWView>
                                          {timeItem.prevCount > 1 ?
                                            <WWText style={{ color: PURE_BLACK, fontSize: 8 }} numberOfLines={1}>more...</WWText> :
                                            null
                                          }
                                        </React.Fragment> :
                                        null
                                      }
                                    </Pressable>
                                    <Pressable
                                      disabled={isDisabled}
                                      style={[
                                        { width: '100%', borderWidth: BORDER_WIDTH, height: 25, justifyContent: 'center' },
                                        Object.keys(selectDateInfo).length > 0 && selectDateInfo.mainKey === timeKey && selectDateInfo.interval === '2nd' ? { borderColor: SELECT_BORDER_COLOR } : { borderColor: WHITE_SMOKE }
                                      ]}
                                      onPress={() => timeSelectFromDay(timeItem, timeKey, "2nd")}
                                    >
                                      {timeItem.frontCount && timeItem.frontCount > 0 ?
                                        <React.Fragment>
                                          <WWView style={{ backgroundColor: timeItem.frontColor, height: 10, width: '100%', borderRadius: 10, paddingLeft: 5, paddingRight: 5, justifyContent: 'center', marginTop: 1 }}>
                                            <WWText style={{ color: PURE_WHITE, fontSize: 9 }} numberOfLines={1}></WWText>
                                          </WWView>
                                          {timeItem.frontCount > 1 ?
                                            <WWText style={{ color: PURE_BLACK, fontSize: 8 }} numberOfLines={1}>more...</WWText> :
                                            null
                                          }
                                        </React.Fragment> :
                                        null
                                      }
                                    </Pressable>
                                  </React.Fragment> :
                                  <React.Fragment>
                                    <WWView style={{ width: '100%', borderWidth: BORDER_WIDTH, height: 25, borderColor: WHITE_SMOKE }} />
                                    <WWView style={{ width: '100%', borderWidth: BORDER_WIDTH, height: 25, borderColor: WHITE_SMOKE }} />
                                  </React.Fragment>
                                }
                              </React.Fragment> :
                              null
                            }
                          </React.Fragment>
                        ))}
                      </WWView>
                    </WWView>
                  </ScrollView>
                </React.Fragment>
              }
            </React.Fragment>
          }
        </React.Fragment>
      }
    </WWView>
  );
};

export default WWCalendar;
