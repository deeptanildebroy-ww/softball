import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface CustomToastProps {
  text1?: string;
  text2?: string;
  props?: {
    bgColor?: string;
  };
}

const CustomToast: React.FC<CustomToastProps> = ({ text1, text2, props }) => {
  return (
    <View style={[styles.container, props?.bgColor && { backgroundColor: props.bgColor }]}>
      <Text style={styles.title}>{text1}</Text>
      {text2 ? <Text style={styles.message}>{text2}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#222",
    borderWidth: 1,
    borderColor: "#FFBA00",
  },
  title: {
    color: "#FFBA00",
    fontSize: 16,
    fontWeight: "700",
  },
  message: {
    color: "#fff",
    marginTop: 4,
  },
});

export default CustomToast;
