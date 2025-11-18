import React, { useState } from "react";
import { StyleSheet, Pressable, Text, View } from "react-native";

interface WWExpandableTextProps {
    text: string;
    textStyle?: object;
    expandedTextStyle?: object;
    readMoreText?: string;
    readLessText?: string;
    readMoreColor?: string;
    textColor?: string;
    fontSize?: number;
    characterLimit?: number;
    iconComponent?: React.ReactNode;
}

const WWExpandableText = ({
    text,
    textStyle = {},
    expandedTextStyle = {},
    readMoreText = "Read full description",
    readLessText = "Read less",
    readMoreColor = "#007AFF",
    textColor = "#333333",
    fontSize = 14,
    characterLimit = 150,
    iconComponent,
}: WWExpandableTextProps) => {
    const [isExpanded, setIsExpanded] = useState(false);

    const toggleReadMore = () => {
        setIsExpanded(!isExpanded);
    };

    const textTempStyle = isExpanded
        ? { ...textStyle, ...expandedTextStyle }
        : textStyle;

    // Check if text length exceeds the character limit
    const shouldShowExpandOption = text && text.length > characterLimit;

    // Display all text or just truncated version based on expanded state
    const displayText =
        isExpanded || !shouldShowExpandOption
            ? text
            : `${text.substring(0, characterLimit)}...`;

    return (
        <View style={styles.container}>
            <Text
                style={[
                    styles.text,
                    { color: textColor, fontSize: fontSize },
                    textTempStyle,
                ]}
            >
                {displayText}
            </Text>

            {shouldShowExpandOption && (
                <Pressable
                    style={({ pressed }) => [
                        styles.readMoreContainer,
                        pressed && styles.pressed,
                    ]}
                    onPress={toggleReadMore}
                >
                    <Text
                        style={[
                            styles.readMoreText,
                            { color: readMoreColor, fontSize: fontSize },
                        ]}
                    >
                        {isExpanded ? readLessText : readMoreText}
                    </Text>
                    {iconComponent ? (
                        iconComponent
                    ) : (
                        <Text style={[styles.icon, { color: readMoreColor }]}>
                            {isExpanded ? "▲" : "▼"}
                        </Text>
                    )}
                </Pressable>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginVertical: 5,
    },
    text: {
        lineHeight: 20,
    },
    readMoreContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 4,
    },
    pressed: {
        opacity: 0.7,
    },
    readMoreText: {
        marginRight: 4,
        fontWeight: "500",
    },
    icon: {
        fontSize: 16,
    },
});

export default WWExpandableText;
// usage
{/* <WWExpandableText
    text="Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum."
/> */}