import React, { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  ViewStyle,
  TextStyle,
  Dimensions,
  TextInput,
} from 'react-native';

export interface WWDateTimePickerRef {
  open: () => void;
  close: () => void;
}

interface CustomStyles {
  // Modal styles
  modalOverlay?: ViewStyle;
  modalContent?: ViewStyle;
  modalHeader?: ViewStyle;
  modalTitle?: TextStyle;
  headerButton?: ViewStyle;
  cancelButton?: TextStyle;
  okButton?: TextStyle;

  // Calendar styles
  dateDisplaySection?: ViewStyle;
  dateDisplayLabel?: TextStyle;
  dateDisplayText?: TextStyle;
  monthYearRow?: ViewStyle;
  monthContainer?: ViewStyle;
  monthLabel?: TextStyle;
  arrowButton?: ViewStyle;
  arrowText?: TextStyle;
  yearSelectorScroll?: ViewStyle;
  yearSmallButton?: ViewStyle;
  selectedYearSmallButton?: ViewStyle;
  yearSmallButtonText?: TextStyle;
  selectedYearSmallButtonText?: TextStyle;
  calendarContainer?: ViewStyle;
  weekDays?: ViewStyle;
  weekDayText?: TextStyle;
  weekRow?: ViewStyle;
  dayCell?: ViewStyle;
  selectedDay?: ViewStyle;
  disabledDay?: ViewStyle;
  dayText?: TextStyle;
  selectedDayText?: TextStyle;
  disabledDayText?: TextStyle;

  // Time picker styles
  timePickerContainer?: ViewStyle;
  timeDisplayLargeContainer?: ViewStyle;
  timeLargeNumber?: TextStyle;
  timeLargeNumberActive?: TextStyle;
  timeLargeSeparator?: TextStyle;
  clockFace?: ViewStyle;
  clockNumber?: ViewStyle;
  selectedClockNumber?: ViewStyle;
  clockNumberText?: TextStyle;
  selectedClockNumberText?: TextStyle;
  clockCenter?: ViewStyle;
  keyboardToggleButton?: ViewStyle;
  keyboardToggleIcon?: TextStyle;
  keyboardInputContainer?: ViewStyle;
  timeInputGroup?: ViewStyle;
  inputLabel?: TextStyle;
  timeInput?: ViewStyle;
  timeInputText?: TextStyle;
  inputSeparator?: TextStyle;

  // DateTime tabs
  datetimeStepTabs?: ViewStyle;
  stepTab?: ViewStyle;
  activeStepTab?: ViewStyle;
  stepTabText?: TextStyle;
  activeStepTabText?: TextStyle;

  // Error styles
  errorText?: TextStyle;
}

interface WWDateTimePickerProps {
  value: Date;
  onChange: (date: Date) => void;
  mode?: 'date' | 'time' | 'datetime';
  minimumDate?: Date;
  maximumDate?: Date;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  showSeconds?: boolean;
  containerStyle?: ViewStyle;
  inputStyle?: ViewStyle;
  textStyle?: TextStyle;
  labelStyle?: TextStyle;
  errorMessage?: string;
  customStyles?: CustomStyles;
}

const WWDateTimePicker = forwardRef<WWDateTimePickerRef, WWDateTimePickerProps>(
  (
    {
      value,
      onChange,
      mode = 'date',
      minimumDate,
      maximumDate,
      label,
      placeholder = 'Select Date',
      disabled = false,
      showSeconds = false,
      containerStyle,
      inputStyle,
      textStyle,
      labelStyle,
      errorMessage,
      customStyles = {},
    },
    ref,
  ) => {
    const [show, setShow] = useState(false);
    const [selectedDate, setSelectedDate] = useState(value);
    const [activeTimeMode, setActiveTimeMode] = useState<'hour' | 'minute' | 'second'>('hour');
    const [useKeyboardInput, setUseKeyboardInput] = useState(false);
    const yearScrollRef = useRef<ScrollView>(null);
    const [datetimeStep, setDatetimeStep] = useState<'date' | 'time'>('date');

    const [keyboardHour, setKeyboardHour] = useState('');
    const [keyboardMinute, setKeyboardMinute] = useState('');
    const [keyboardSecond, setKeyboardSecond] = useState('');

    useImperativeHandle(ref, () => ({
      open: () => setShow(true),
      close: () => handleCancel(),
    }));

    useEffect(() => {
      setSelectedDate(value);
    }, [value]);

    // UPDATED: Added datetimeStep to dependency array
    useEffect(() => {
      if (show && yearScrollRef.current && (mode === 'date' || mode === 'datetime')) {
        // Only scroll when we're viewing the date picker
        if ((mode === 'datetime' && datetimeStep === 'date') || mode === 'date') {
          const yearIndex = getYearRange().indexOf(selectedDate.getFullYear());
          if (yearIndex !== -1) {
            const scrollPosition = yearIndex * 56 - 50;
            setTimeout(() => {
              yearScrollRef.current?.scrollTo({ x: scrollPosition, animated: true });
            }, 100);
          }
        }
      }
    }, [show, mode, datetimeStep]); // Added datetimeStep here

    useEffect(() => {
      if (useKeyboardInput) {
        setKeyboardHour(selectedDate.getHours().toString().padStart(2, '0'));
        setKeyboardMinute(selectedDate.getMinutes().toString().padStart(2, '0'));
        setKeyboardSecond(selectedDate.getSeconds().toString().padStart(2, '0'));
      }
    }, [useKeyboardInput]);

    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const monthsShort = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];

    const formatDate = (date: Date): string => {
      if (mode === 'time') {
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        const seconds = date.getSeconds().toString().padStart(2, '0');
        return showSeconds ? `${hours}:${minutes}:${seconds}` : `${hours}:${minutes}`;
      } else if (mode === 'datetime') {
        const day = date.getDate();
        const month = months[date.getMonth()];
        const year = date.getFullYear();
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        const seconds = date.getSeconds().toString().padStart(2, '0');
        const timeStr = showSeconds ? `${hours}:${minutes}:${seconds}` : `${hours}:${minutes}`;
        return `${month} ${day}, ${year} ${timeStr}`;
      } else {
        const day = date.getDate();
        const month = months[date.getMonth()];
        const year = date.getFullYear();
        return `${month} ${day}, ${year}`;
      }
    };

    const getDaysInMonth = (year: number, month: number): number => {
      return new Date(year, month + 1, 0).getDate();
    };

    const getYearRange = (): number[] => {
      const currentYear = new Date().getFullYear();
      const startYear = minimumDate?.getFullYear() || currentYear - 100;
      const endYear = maximumDate?.getFullYear() || currentYear + 100;
      const years: number[] = [];
      for (let year = startYear; year <= endYear; year++) {
        years.push(year);
      }
      return years;
    };

    const handleConfirm = () => {
      const dateToPass = new Date(selectedDate);
      onChange(dateToPass);
      setShow(false);
      setUseKeyboardInput(false);
      setDatetimeStep('date');
    };

    const handleCancel = () => {
      setSelectedDate(new Date(value));
      setShow(false);
      setUseKeyboardInput(false);
      setDatetimeStep('date');
    };

    const changeMonth = (direction: number) => {
      const newDate = new Date(selectedDate);
      newDate.setMonth(selectedDate.getMonth() + direction);
      
      if (minimumDate && newDate < minimumDate) return;
      if (maximumDate && newDate > maximumDate) return;
      
      setSelectedDate(newDate);
    };

    const changeYear = (year: number) => {
      const newDate = new Date(selectedDate);
      newDate.setFullYear(year);
      
      if (minimumDate && newDate < minimumDate) {
        newDate.setMonth(minimumDate.getMonth());
        newDate.setDate(minimumDate.getDate());
      }
      if (maximumDate && newDate > maximumDate) {
        newDate.setMonth(maximumDate.getMonth());
        newDate.setDate(maximumDate.getDate());
      }
      
      setSelectedDate(newDate);
    };

    const selectDay = (day: number) => {
      const newDate = new Date(selectedDate);
      newDate.setDate(day);
      
      if (minimumDate && newDate < minimumDate) return;
      if (maximumDate && newDate > maximumDate) return;
      
      setSelectedDate(newDate);
    };

    const changeHour = (hour: number) => {
      const newDate = new Date(selectedDate);
      newDate.setHours(hour);
      setSelectedDate(newDate);
    };

    const changeMinute = (minute: number) => {
      const newDate = new Date(selectedDate);
      newDate.setMinutes(minute);
      setSelectedDate(newDate);
    };

    const changeSecond = (second: number) => {
      const newDate = new Date(selectedDate);
      newDate.setSeconds(second);
      setSelectedDate(newDate);
    };

    const isDateDisabled = (day: number): boolean => {
      const testDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), day);
      testDate.setHours(0, 0, 0, 0);
      
      if (minimumDate) {
        const minDateOnly = new Date(minimumDate);
        minDateOnly.setHours(0, 0, 0, 0);
        if (testDate < minDateOnly) {
          return true;
        }
      }
      
      if (maximumDate) {
        const maxDateOnly = new Date(maximumDate);
        maxDateOnly.setHours(0, 0, 0, 0);
        if (testDate > maxDateOnly) {
          return true;
        }
      }
      
      return false;
    };

    const renderCalendar = () => {
      const year = selectedDate.getFullYear();
      const month = selectedDate.getMonth();
      const daysInMonth = getDaysInMonth(year, month);
      const firstDay = new Date(year, month, 1).getDay();
      
      const days: (number | null)[] = [];
      
      for (let i = 0; i < firstDay; i++) {
        days.push(null);
      }
      
      for (let day = 1; day <= daysInMonth; day++) {
        days.push(day);
      }

      while (days.length % 7 !== 0) {
        days.push(null);
      }

      const weeks: (number | null)[][] = [];
      for (let i = 0; i < days.length; i += 7) {
        weeks.push(days.slice(i, i + 7));
      }

      return (
        <View style={[styles.calendarContainer, customStyles.calendarContainer]}>
          <View style={[styles.weekDays, customStyles.weekDays]}>
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
              <Text key={`weekday-${index}`} style={[styles.weekDayText, customStyles.weekDayText]}>{day}</Text>
            ))}
          </View>
          
          {weeks.map((week, weekIndex) => (
            <View key={`week-${weekIndex}`} style={[styles.weekRow, customStyles.weekRow]}>
              {week.map((day, dayIndex) => {
                const isSelected = day === selectedDate.getDate() && 
                                  selectedDate.getMonth() === month && 
                                  selectedDate.getFullYear() === year;
                const isDisabled = day ? isDateDisabled(day) : false;
                
                return (
                  <TouchableOpacity
                    key={`day-${weekIndex}-${dayIndex}`}
                    style={[
                      styles.dayCell,
                      customStyles.dayCell,
                      isSelected && [styles.selectedDay, customStyles.selectedDay],
                      isDisabled && [styles.disabledDay, customStyles.disabledDay],
                    ]}
                    onPress={() => day && !isDisabled && selectDay(day)}
                    disabled={!day || isDisabled}
                  >
                    {day && (
                      <Text
                        style={[
                          styles.dayText,
                          customStyles.dayText,
                          isSelected && [styles.selectedDayText, customStyles.selectedDayText],
                          isDisabled && [styles.disabledDayText, customStyles.disabledDayText],
                        ]}
                      >
                        {day}
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>
      );
    };

    const renderTimePicker = () => {
      const currentHour = selectedDate.getHours();
      const currentMinute = selectedDate.getMinutes();
      const currentSecond = selectedDate.getSeconds();

      const getHourPositions = () => {
        const positions = [];
        const outerRadius = 85;
        const innerRadius = 55;
        
        for (let i = 0; i < 24; i++) {
          const hour = i;
          const isInner = i >= 12;
          const radius = isInner ? innerRadius : outerRadius;
          
          const clockPosition = i % 12;
          const angle = (clockPosition * 30 - 90) * (Math.PI / 180);
          
          const x = 120 + radius * Math.cos(angle);
          const y = 120 + radius * Math.sin(angle);
          
          positions.push({ hour, x, y, angle, i, isInner });
        }
        return positions;
      };

      const getMinutePositions = () => {
        const positions = [];
        const radius = 85;
        
        for (let i = 0; i < 60; i += 5) {
          const minute = i;
          const angle = (i * 6 - 90) * (Math.PI / 180);
          
          const x = 120 + radius * Math.cos(angle);
          const y = 120 + radius * Math.sin(angle);
          
          positions.push({ minute, x, y, angle, i });
        }
        return positions;
      };

      const getSecondPositions = () => {
        const positions = [];
        const radius = 85;
        
        for (let i = 0; i < 60; i += 5) {
          const second = i;
          const angle = (i * 6 - 90) * (Math.PI / 180);
          
          const x = 120 + radius * Math.cos(angle);
          const y = 120 + radius * Math.sin(angle);
          
          positions.push({ second, x, y, angle, i });
        }
        return positions;
      };

      const hourPositions = getHourPositions();
      const minutePositions = getMinutePositions();
      const secondPositions = getSecondPositions();

      return (
        <View style={[styles.timePickerContainer, customStyles.timePickerContainer]}>
          <View style={[styles.timeDisplayLargeContainer, customStyles.timeDisplayLargeContainer]}>
            <TouchableOpacity onPress={() => setActiveTimeMode('hour')}>
              <Text
                style={[
                  styles.timeLargeNumber,
                  customStyles.timeLargeNumber,
                  activeTimeMode === 'hour' && [styles.timeLargeNumberActive, customStyles.timeLargeNumberActive],
                ]}
              >
                {currentHour.toString().padStart(2, '0')}
              </Text>
            </TouchableOpacity>
            <Text style={[styles.timeLargeSeparator, customStyles.timeLargeSeparator]}>:</Text>
            <TouchableOpacity onPress={() => setActiveTimeMode('minute')}>
              <Text
                style={[
                  styles.timeLargeNumber,
                  customStyles.timeLargeNumber,
                  activeTimeMode === 'minute' && [styles.timeLargeNumberActive, customStyles.timeLargeNumberActive],
                ]}
              >
                {currentMinute.toString().padStart(2, '0')}
              </Text>
            </TouchableOpacity>
            {showSeconds && (
              <>
                <Text style={[styles.timeLargeSeparator, customStyles.timeLargeSeparator]}>:</Text>
                <TouchableOpacity onPress={() => setActiveTimeMode('second')}>
                  <Text
                    style={[
                      styles.timeLargeNumber,
                      customStyles.timeLargeNumber,
                      activeTimeMode === 'second' && [styles.timeLargeNumberActive, customStyles.timeLargeNumberActive],
                    ]}
                  >
                    {currentSecond.toString().padStart(2, '0')}
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>

          <View style={styles.clockSection}>
            <View style={styles.clockContainer}>
              <View style={[styles.clockFace, customStyles.clockFace]}>
                {activeTimeMode === 'hour' && (
                  <>
                    {hourPositions.map((pos) => (
                      <TouchableOpacity
                        key={`hour-${pos.i}`}
                        onPress={() => changeHour(pos.hour)}
                        style={[
                          styles.clockNumber,
                          customStyles.clockNumber,
                          { left: pos.x - 20, top: pos.y - 20 },
                          currentHour === pos.hour && [styles.selectedClockNumber, customStyles.selectedClockNumber],
                        ]}
                      >
                        <Text
                          style={[
                            styles.clockNumberText,
                            customStyles.clockNumberText,
                            currentHour === pos.hour && [styles.selectedClockNumberText, customStyles.selectedClockNumberText],
                          ]}
                        >
                          {pos.hour}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </>
                )}

                {activeTimeMode === 'minute' && (
                  <>
                    {minutePositions.map((pos) => (
                      <TouchableOpacity
                        key={`minute-${pos.i}`}
                        onPress={() => changeMinute(pos.minute)}
                        style={[
                          styles.clockNumber,
                          customStyles.clockNumber,
                          { left: pos.x - 20, top: pos.y - 20 },
                          currentMinute === pos.minute && [styles.selectedClockNumber, customStyles.selectedClockNumber],
                        ]}
                      >
                        <Text
                          style={[
                            styles.clockNumberText,
                            customStyles.clockNumberText,
                            currentMinute === pos.minute && [styles.selectedClockNumberText, customStyles.selectedClockNumberText],
                          ]}
                        >
                          {pos.minute.toString().padStart(2, '0')}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </>
                )}

                {activeTimeMode === 'second' && showSeconds && (
                  <>
                    {secondPositions.map((pos) => (
                      <TouchableOpacity
                        key={`second-${pos.i}`}
                        onPress={() => changeSecond(pos.second)}
                        style={[
                          styles.clockNumber,
                          customStyles.clockNumber,
                          { left: pos.x - 20, top: pos.y - 20 },
                          currentSecond === pos.second && [styles.selectedClockNumber, customStyles.selectedClockNumber],
                        ]}
                      >
                        <Text
                          style={[
                            styles.clockNumberText,
                            customStyles.clockNumberText,
                            currentSecond === pos.second && [styles.selectedClockNumberText, customStyles.selectedClockNumberText],
                          ]}
                        >
                          {pos.second.toString().padStart(2, '0')}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </>
                )}

                <View style={[styles.clockCenter, customStyles.clockCenter]} />
              </View>

              <TouchableOpacity
                style={[styles.keyboardToggleButton, customStyles.keyboardToggleButton]}
                onPress={() => setUseKeyboardInput(!useKeyboardInput)}
              >
                <Text style={[styles.keyboardToggleIcon, customStyles.keyboardToggleIcon]}>⌨️</Text>
              </TouchableOpacity>
            </View>

            {useKeyboardInput && (
              <View style={[styles.keyboardInputContainer, customStyles.keyboardInputContainer]}>
                <View style={styles.inputRow}>
                  <View style={[styles.timeInputGroup, customStyles.timeInputGroup]}>
                    <Text style={[styles.inputLabel, customStyles.inputLabel]}>Hour</Text>
                    <TextInput
                      style={[styles.timeInput, customStyles.timeInput]}
                      keyboardType="number-pad"
                      maxLength={2}
                      value={keyboardHour}
                      placeholderTextColor="#999"
                      onChangeText={(text) => {
                        setKeyboardHour(text);
                        const num = parseInt(text) || 0;
                        if (text && num >= 0 && num <= 23) {
                          changeHour(num);
                        }
                      }}
                    />
                  </View>
                  <Text style={[styles.inputSeparator, customStyles.inputSeparator]}>:</Text>
                  <View style={[styles.timeInputGroup, customStyles.timeInputGroup]}>
                    <Text style={[styles.inputLabel, customStyles.inputLabel]}>Minute</Text>
                    <TextInput
                      style={[styles.timeInput, customStyles.timeInput]}
                      keyboardType="number-pad"
                      maxLength={2}
                      value={keyboardMinute}
                      placeholderTextColor="#999"
                      onChangeText={(text) => {
                        setKeyboardMinute(text);
                        const num = parseInt(text) || 0;
                        if (text && num >= 0 && num <= 59) {
                          changeMinute(num);
                        }
                      }}
                    />
                  </View>
                  {showSeconds && (
                    <>
                      <Text style={[styles.inputSeparator, customStyles.inputSeparator]}>:</Text>
                      <View style={[styles.timeInputGroup, customStyles.timeInputGroup]}>
                        <Text style={[styles.inputLabel, customStyles.inputLabel]}>Second</Text>
                        <TextInput
                          style={[styles.timeInput, customStyles.timeInput]}
                          keyboardType="number-pad"
                          maxLength={2}
                          value={keyboardSecond}
                          placeholderTextColor="#999"
                          onChangeText={(text) => {
                            setKeyboardSecond(text);
                            const num = parseInt(text) || 0;
                            if (text && num >= 0 && num <= 59) {
                              changeSecond(num);
                            }
                          }}
                        />
                      </View>
                    </>
                  )}
                </View>
              </View>
            )}
          </View>
        </View>
      );
    };

    return (
      <View style={[styles.container, containerStyle]}>
        {label && <Text style={[styles.label, labelStyle]}>{label}</Text>}

        <Modal
          transparent
          animationType="fade"
          visible={show}
          onRequestClose={handleCancel}
          statusBarTranslucent={true}
        >
          <View style={[styles.modalOverlay, customStyles.modalOverlay]}>
            <View style={[styles.modalContent, customStyles.modalContent]}>
              <View style={[styles.modalHeader, customStyles.modalHeader]}>
                <TouchableOpacity onPress={handleCancel} style={[styles.headerButton, customStyles.headerButton]}>
                  <Text style={[styles.cancelButton, customStyles.cancelButton]}>Cancel</Text>
                </TouchableOpacity>
                <Text style={[styles.modalTitle, customStyles.modalTitle]}>
                  {mode === 'time' ? 'Select Time' : mode === 'datetime' ? 
                    (datetimeStep === 'date' ? 'Select Date' : 'Select Time') : 'Select Date'}
                </Text>
                <TouchableOpacity onPress={handleConfirm} style={[styles.headerButton, customStyles.headerButton]}>
                  <Text style={[styles.okButton, customStyles.okButton]}>OK</Text>
                </TouchableOpacity>
              </View>

              {mode === 'datetime' && (
                <View style={[styles.datetimeStepTabs, customStyles.datetimeStepTabs]}>
                  <TouchableOpacity
                    style={[
                      styles.stepTab,
                      customStyles.stepTab,
                      datetimeStep === 'date' && [styles.activeStepTab, customStyles.activeStepTab],
                    ]}
                    onPress={() => setDatetimeStep('date')}
                  >
                    <Text
                      style={[
                        styles.stepTabText,
                        customStyles.stepTabText,
                        datetimeStep === 'date' && [styles.activeStepTabText, customStyles.activeStepTabText],
                      ]}
                    >
                      📅 Date
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.stepTab,
                      customStyles.stepTab,
                      datetimeStep === 'time' && [styles.activeStepTab, customStyles.activeStepTab],
                    ]}
                    onPress={() => setDatetimeStep('time')}
                  >
                    <Text
                      style={[
                        styles.stepTabText,
                        customStyles.stepTabText,
                        datetimeStep === 'time' && [styles.activeStepTabText, customStyles.activeStepTabText],
                      ]}
                    >
                      🕐 Time
                    </Text>
                  </TouchableOpacity>
                </View>
              )}

              <ScrollView 
                style={[styles.pickerScrollView]}
                contentContainerStyle={[styles.scrollViewContent]}
                showsVerticalScrollIndicator={false}
              >
                <View style={[styles.pickerContainer]}>
                  {mode === 'date' ? (
                    <>
                      <View style={[styles.dateDisplaySection, customStyles.dateDisplaySection]}>
                        <View>
                          <Text style={[styles.dateDisplayLabel, customStyles.dateDisplayLabel]}>Select Date</Text>
                          <Text style={[styles.dateDisplayText, customStyles.dateDisplayText]}>
                            {monthsShort[selectedDate.getMonth()]} {selectedDate.getDate()}, {selectedDate.getFullYear()}
                          </Text>
                        </View>
                      </View>

                      <View style={[styles.monthYearRow, customStyles.monthYearRow]}>
                        <View style={[styles.monthContainer, customStyles.monthContainer]}>
                          <Text style={[styles.monthLabel, customStyles.monthLabel]}>
                            {months[selectedDate.getMonth()]} {selectedDate.getFullYear()}
                          </Text>
                          <View style={styles.arrowButtons}>
                            <TouchableOpacity
                              onPress={() => changeMonth(-1)}
                              style={[styles.arrowButton, customStyles.arrowButton]}
                            >
                              <Text style={[styles.arrowText, customStyles.arrowText]}>‹</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                              onPress={() => changeMonth(1)}
                              style={[styles.arrowButton, customStyles.arrowButton]}
                            >
                              <Text style={[styles.arrowText, customStyles.arrowText]}>›</Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      </View>

                      <ScrollView
                        ref={yearScrollRef}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        style={[styles.yearSelectorScroll, customStyles.yearSelectorScroll]}
                        contentContainerStyle={[styles.yearSelectorContent]}
                      >
                        {getYearRange().map((year) => (
                          <TouchableOpacity
                            key={`year-${year}`}
                            onPress={() => changeYear(year)}
                            style={[
                              styles.yearSmallButton,
                              customStyles.yearSmallButton,
                              year === selectedDate.getFullYear() && [styles.selectedYearSmallButton, customStyles.selectedYearSmallButton],
                            ]}
                          >
                            <Text
                              style={[
                                styles.yearSmallButtonText,
                                customStyles.yearSmallButtonText,
                                year === selectedDate.getFullYear() && [styles.selectedYearSmallButtonText, customStyles.selectedYearSmallButtonText],
                              ]}
                            >
                              {year}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </ScrollView>

                      {renderCalendar()}
                    </>
                  ) : mode === 'time' ? (
                    renderTimePicker()
                  ) : (
                    <>
                      {datetimeStep === 'date' ? (
                        <>
                          <View style={[styles.dateDisplaySection, customStyles.dateDisplaySection]}>
                            <View>
                              <Text style={[styles.dateDisplayLabel, customStyles.dateDisplayLabel]}>Select Date</Text>
                              <Text style={[styles.dateDisplayText, customStyles.dateDisplayText]}>
                                {monthsShort[selectedDate.getMonth()]} {selectedDate.getDate()}, {selectedDate.getFullYear()}
                              </Text>
                            </View>
                          </View>

                          <View style={[styles.monthYearRow, customStyles.monthYearRow]}>
                            <View style={[styles.monthContainer, customStyles.monthContainer]}>
                              <Text style={[styles.monthLabel, customStyles.monthLabel]}>
                                {months[selectedDate.getMonth()]} {selectedDate.getFullYear()}
                              </Text>
                              <View style={styles.arrowButtons}>
                                <TouchableOpacity
                                  onPress={() => changeMonth(-1)}
                                  style={[styles.arrowButton, customStyles.arrowButton]}
                                >
                                  <Text style={[styles.arrowText, customStyles.arrowText]}>‹</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                  onPress={() => changeMonth(1)}
                                  style={[styles.arrowButton, customStyles.arrowButton]}
                                >
                                  <Text style={[styles.arrowText, customStyles.arrowText]}>›</Text>
                                </TouchableOpacity>
                              </View>
                            </View>
                          </View>

                          <ScrollView
                            ref={yearScrollRef}
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            style={[styles.yearSelectorScroll, customStyles.yearSelectorScroll]}
                            contentContainerStyle={[styles.yearSelectorContent]}
                          >
                            {getYearRange().map((year) => (
                              <TouchableOpacity
                                key={`year-${year}`}
                                onPress={() => changeYear(year)}
                                style={[
                                  styles.yearSmallButton,
                                  customStyles.yearSmallButton,
                                  year === selectedDate.getFullYear() && [styles.selectedYearSmallButton, customStyles.selectedYearSmallButton],
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.yearSmallButtonText,
                                    customStyles.yearSmallButtonText,
                                    year === selectedDate.getFullYear() && [styles.selectedYearSmallButtonText, customStyles.selectedYearSmallButtonText],
                                  ]}
                                >
                                  {year}
                                </Text>
                              </TouchableOpacity>
                            ))}
                          </ScrollView>

                          {renderCalendar()}
                        </>
                      ) : (
                        renderTimePicker()
                      )}
                    </>
                  )}
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>

        {errorMessage && (
          <Text style={[styles.errorText, customStyles.errorText]}>{errorMessage}</Text>
        )}
      </View>
    );
  }
);

WWDateTimePicker.displayName = 'WWDateTimePicker';

const { height, width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    marginVertical: 8
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  errorText: {
    fontSize: 12,
    color: '#ef4444',
    marginTop: 4,
    marginLeft: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    maxHeight: height * 0.9,
    width: width * 0.9
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  headerButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  cancelButton: {
    fontSize: 14,
    color: '#17a2b8',
    fontWeight: '500',
  },
  okButton: {
    fontSize: 14,
    color: '#17a2b8',
    fontWeight: '600',
  },
  datetimeStepTabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  stepTab: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginHorizontal: 4,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
  },
  activeStepTab: {
    backgroundColor: '#17a2b8',
  },
  stepTabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  activeStepTabText: {
    color: '#fff',
    fontWeight: '600',
  },
  pickerScrollView: {
    maxHeight: height * 0.75,
  },
  scrollViewContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  pickerContainer: {
    paddingHorizontal: 20,
    paddingVertical:20,
    paddingTop: 16,
  },
  dateDisplaySection: {
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  dateDisplayLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#999',
    marginBottom: 4,
  },
  dateDisplayText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  monthYearRow: {
    marginBottom: 20,
  },
  monthContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  monthLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  arrowButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  arrowButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  arrowText: {
    fontSize: 18,
    color: '#17a2b8',
    fontWeight: '600',
  },
  yearSelectorScroll: {
    marginBottom: 16,
  },
  yearSelectorContent: {
    paddingHorizontal: 0,
    gap: 6,
  },
  yearSmallButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 4,
    backgroundColor: '#f5f5f5',
    marginRight: 6,
  },
  selectedYearSmallButton: {
    backgroundColor: '#17a2b8',
  },
  yearSmallButtonText: {
    fontSize: 11,
    color: '#666',
    fontWeight: '500',
  },
  selectedYearSmallButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  calendarContainer: {
    marginTop: 12,
  },
  weekDays: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  weekDayText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: '#999',
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  dayCell: {
    flex: 1,
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  selectedDay: {
    backgroundColor: '#17a2b8',
  },
  disabledDay: {
    opacity: 0.3,
  },
  dayText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  selectedDayText: {
    color: '#fff',
    fontWeight: '600',
  },
  disabledDayText: {
    color: '#ccc',
  },
  timePickerContainer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  timeDisplayLargeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
    gap: 4,
  },
  timeLargeNumber: {
    fontSize: 48,
    fontWeight: '700',
    color: '#ccc',
    minWidth: 60,
    textAlign: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  timeLargeNumberActive: {
    color: '#7c3aed',
  },
  timeLargeSeparator: {
    fontSize: 48,
    fontWeight: '700',
    color: '#333',
  },
  clockSection: {
    alignItems: 'center',
  },
  clockContainer: {
    alignItems: 'center',
  },
  clockFace: {
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    borderWidth: 2,
    borderColor: '#ddd',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  clockNumber: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedClockNumber: {
    backgroundColor: '#17a2b8',
  },
  clockNumberText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#666',
  },
  selectedClockNumberText: {
    color: '#fff',
    fontWeight: '700',
  },
  clockCenter: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#17a2b8',
    position: 'absolute',
    zIndex: 10,
  },
  keyboardToggleButton: {
    marginTop: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  keyboardToggleIcon: {
    fontSize: 20,
  },
  keyboardInputContainer: {
    marginTop: 24,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    width: '100%',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  timeInputGroup: {
    alignItems: 'center',
  },
  inputLabel: {
    fontSize: 11,
    color: '#999',
    marginBottom: 6,
    fontWeight: '500',
  },
  timeInput: {
    width: 60,
    height: 48,
    borderWidth: 2,
    borderColor: '#17a2b8',
    borderRadius: 8,
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    color: '#333',
    backgroundColor: '#fff',
  },
  inputSeparator: {
    fontSize: 28,
    fontWeight: '700',
    color: '#333',
    marginTop: 16,
  },
});

export default WWDateTimePicker;
