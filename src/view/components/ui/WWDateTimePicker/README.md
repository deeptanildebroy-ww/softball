### Usage

import React, { useRef, useState } from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import WWDateTimePicker, { WWDateTimePickerRef } from './WWDateTimePicker';

const DateTimeView = () => {
  const datePickerRef = useRef<WWDateTimePickerRef>(null);
  const [selectedDate, setSelectedDate] = useState(new Date());

  const handleOpenPicker = () => {
    datePickerRef.current?.open();
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.inputButton}
        onPress={handleOpenPicker}
      >
        <Text style={styles.inputText}>
          {selectedDate.toLocaleDateString()}
        </Text>
        <Text style={styles.icon}>📅</Text>
      </TouchableOpacity>

      <WWDateTimePicker
        ref={datePickerRef}
        value={selectedDate}
        onChange={(date) => {
            setSelectedDate(date)
        }}
        mode="date"
        showSeconds={true}
        customStyles={{
          // Modal customization
          modalContent: {
            backgroundColor: '#f8f9fa',
            borderRadius: 20,
          },
          modalHeader: {
            backgroundColor: '#17a2b8',
            borderBottomWidth: 0,
          },
          modalTitle: {
            color: '#fff',
            fontSize: 18,
          },
          okButton: {
            color: '#fff',
            fontSize: 15,
          },
          cancelButton: {
            color: '#fff',
          },
          
          // Calendar customization
          selectedDay: {
            backgroundColor: '#28a745',
          },
          dayText: {
            fontSize: 15,
          },
          
          // Time picker customization
          selectedClockNumber: {
            backgroundColor: '#28a745',
          },
          clockFace: {
            borderColor: '#17a2b8',
            borderWidth: 3,
          },
          
          // DateTime tabs customization
          activeStepTab: {
            backgroundColor: '#28a745',
          },
          stepTabText: {
            fontSize: 15,
          },
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  inputButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 48,
  },
  inputText: {
    fontSize: 16,
    color: '#1f2937',
    flex: 1,
  },
  icon: {
    fontSize: 20,
    marginLeft: 8,
  },
});

export default DateTimeView;
