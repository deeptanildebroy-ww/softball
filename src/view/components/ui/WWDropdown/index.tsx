import React, { useState, useRef, useEffect } from "react";
import {
    StyleSheet,
    Pressable,
    Animated,
    Easing,
    Platform,
    UIManager,
    TextInput,
    TouchableWithoutFeedback,
    View,
    Dimensions,
    Modal,
    ViewStyle,
    StyleProp,
    DimensionValue,
    TextStyle,
} from "react-native";
import { WWFlatList, WWText, WWView } from "../../atoms";
import { useColor } from "../../../../model";
import { FontFamily } from "../../../../assets/fonts";
import { IconComponent } from "../../../../assets";
import { useFontSize } from "../../../../hooks";
import { FontSize } from "../../../../constants";

// Enable LayoutAnimation for Android
if (Platform.OS === "android") {
    if (UIManager.setLayoutAnimationEnabledExperimental) {
        UIManager.setLayoutAnimationEnabledExperimental(true);
    }
}

export interface DropdownItem {
    label: string;
    value: string;
}

// Base props shared by both dropdown components
export interface BaseDropdownProps {
    placeholder: string;
    items: DropdownItem[];
    containerStyle?: StyleProp<ViewStyle>;
    isSearch?: boolean;
    searchPlaceholder?: string;
    dropdownPosition?: "bottom" | "top";
    zIndex?: number;
    dropdownWidth?: number | string;
    maxHeight?: number;
    onDropdownOpen?: () => void;
    onDropdownClose?: () => void;
    disabled?: boolean;
    dropdownTextStyle?: StyleProp<TextStyle>;
    displayTextStyle?: StyleProp<TextStyle>;
}

// Props specific to the single select dropdown
export interface WWSingleSelectDropdownProps extends BaseDropdownProps {
    onSelect?: (item: DropdownItem) => void;
    selectedValue?: string;
}

// Props specific to the multiple select dropdown
export interface WWMultipleSelectDropdownProps extends BaseDropdownProps {
    onSelect?: (items: DropdownItem[]) => void;
    selectedValues?: string[];
}

/**
 * Single Select Dropdown Component
 * Uses a modal approach to prevent nesting issues with ScrollView
 */
const WWSingleSelectDropdown: React.FC<WWSingleSelectDropdownProps> = ({
    placeholder,
    items,
    onSelect,
    selectedValue,
    containerStyle,
    isSearch = false,
    searchPlaceholder = "Search...",
    dropdownPosition = "bottom",
    zIndex = 100,
    dropdownWidth,
    maxHeight = 300,
    onDropdownOpen,
    onDropdownClose,
    disabled = false,
    dropdownTextStyle,
    displayTextStyle
}) => {
    const getColor = useColor();
    const [visible, setVisible] = useState<boolean>(false);
    const [searchText, setSearchText] = useState<string>("");
    const [filteredItems, setFilteredItems] = useState<DropdownItem[]>(items);
    const [selected, setSelected] = useState<DropdownItem | undefined>(
        selectedValue
            ? items.find((item) => item.value === selectedValue)
            : undefined,
    );
    const [dropdownMeasurements, setDropdownMeasurements] = useState({
        width: 0,
        height: 0,
        pageX: 0,
        pageY: 0,
    });
    const styles = getButtonStyles(getColor);

    // Animation values
    const rotateAnim = useRef(new Animated.Value(0)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.8)).current;
    const slideAnim = useRef(new Animated.Value(-10)).current;

    // Reference to measure the dropdown container
    const containerRef = useRef<View>(null);

    useEffect(() => {
        // Update the selected item if selectedValue changes
        const selectedItem = items.find((item) => item.value === selectedValue);
        if (selectedItem) {
            setSelected(selectedItem);
        }
    }, [selectedValue, items]);

    useEffect(() => {
        // Filter items based on search text
        if (searchText) {
            const filtered = items.filter((item) =>
                item.label.toLowerCase().includes(searchText.toLowerCase()),
            );
            setFilteredItems(filtered);
        } else {
            setFilteredItems(items);
        }
    }, [searchText, items]);

    const toggleDropdown = (): void => {
        // Measure container for proper positioning
        if (containerRef.current) {
            containerRef.current.measure((x, y, width, height, pageX, pageY) => {
                setDropdownMeasurements({
                    width: dropdownWidth ? Number(dropdownWidth) : width,
                    height,
                    pageX,
                    pageY,
                });

                const newVisibleState = !visible;
                setVisible(newVisibleState);

                // Handle dropdown open/close events
                if (newVisibleState) {
                    if (onDropdownOpen) onDropdownOpen();
                } else {
                    if (onDropdownClose) onDropdownClose();
                }

                // Animate everything together
                if (newVisibleState) {
                    // Opening animation
                    Animated.parallel([
                        // Arrow rotation
                        Animated.timing(rotateAnim, {
                            toValue: 1,
                            duration: 300,
                            easing: Easing.bezier(0.4, 0.0, 0.2, 1),
                            useNativeDriver: true,
                        }),
                        // Fade in
                        Animated.timing(fadeAnim, {
                            toValue: 1,
                            duration: 250,
                            easing: Easing.out(Easing.quad),
                            useNativeDriver: true,
                        }),
                        // Scale up
                        Animated.timing(scaleAnim, {
                            toValue: 1,
                            duration: 300,
                            easing: Easing.bezier(0.175, 0.885, 0.32, 1.275),
                            useNativeDriver: true,
                        }),
                        // Slide in
                        Animated.timing(slideAnim, {
                            toValue: 0,
                            duration: 300,
                            easing: Easing.bezier(0.4, 0.0, 0.2, 1),
                            useNativeDriver: true,
                        }),
                    ]).start();
                } else {
                    // Closing animation
                    Animated.parallel([
                        // Arrow rotation back
                        Animated.timing(rotateAnim, {
                            toValue: 0,
                            duration: 250,
                            easing: Easing.bezier(0.4, 0.0, 0.2, 1),
                            useNativeDriver: true,
                        }),
                        // Fade out
                        Animated.timing(fadeAnim, {
                            toValue: 0,
                            duration: 200,
                            easing: Easing.in(Easing.quad),
                            useNativeDriver: true,
                        }),
                        // Scale down
                        Animated.timing(scaleAnim, {
                            toValue: 0.8,
                            duration: 200,
                            easing: Easing.in(Easing.quad),
                            useNativeDriver: true,
                        }),
                        // Slide out
                        Animated.timing(slideAnim, {
                            toValue: -10,
                            duration: 200,
                            easing: Easing.in(Easing.quad),
                            useNativeDriver: true,
                        }),
                    ]).start();
                }
            });
        }
    };

    const closeDropdown = (): void => {
        if (!visible) return;

        // Closing animation
        Animated.parallel([
            Animated.timing(rotateAnim, {
                toValue: 0,
                duration: 250,
                easing: Easing.bezier(0.4, 0.0, 0.2, 1),
                useNativeDriver: true,
            }),
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 200,
                easing: Easing.in(Easing.quad),
                useNativeDriver: true,
            }),
            Animated.timing(scaleAnim, {
                toValue: 0.8,
                duration: 200,
                easing: Easing.in(Easing.quad),
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: -10,
                duration: 200,
                easing: Easing.in(Easing.quad),
                useNativeDriver: true,
            }),
        ]).start(() => {
            // Reset search when closing
            setSearchText("");
            setVisible(false);

            if (onDropdownClose) onDropdownClose();
        });
    };

    const onItemPress = (item: DropdownItem): void => {
        setSelected(item);
        onSelect && onSelect(item);
        closeDropdown();
    };

    const renderItem = ({ item }: { item: DropdownItem }): React.JSX.Element => (
        <Pressable
            style={({ pressed }) => [
                styles.item,
                selected?.value === item.value && styles.selectedItem,
                pressed && styles.pressedItem,
            ]}
            onPress={() => onItemPress(item)}
        >
            <WWView style={styles.itemContent}>
                <WWText
                    style={[{ fontFamily: (selected?.value === item.value) ? FontFamily.UrbanistBold : FontFamily.UrbanistSemiBold }, dropdownTextStyle]}
                    color={(selected?.value === item.value) ? getColor.primaryIndigo100 : getColor.grey2}
                >
                    {item.label}
                </WWText>

                {selected?.value === item.value && (
                    <IconComponent.CheckMarkIcon color={getColor.primaryIndigo100}/>
                )}
            </WWView>
        </Pressable>
    );

    // Arrow rotation interpolation
    const rotate = rotateAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ["0deg", "180deg"],
    });

    // Custom arrow component with animation
    const renderArrow = (): React.JSX.Element => (
        <Animated.View style={[styles.arrowContainer, { transform: [{ rotate }] }]}>
            <IconComponent.DownArrow height={15} width={15} color={getColor.grey3} />
        </Animated.View>
    );

    // Calculate dropdown position
    const getDropdownPosition = () => {
        const windowHeight = Dimensions.get("window").height;
        const windowWidth = Dimensions.get("window").width;

        // Determine if there's enough space below
        const spaceBelow =
            windowHeight - dropdownMeasurements.pageY - dropdownMeasurements.height;
        const estimatedDropdownHeight = Math.min(
            filteredItems.length * 50 + (isSearch ? 50 : 0),
            maxHeight,
        );

        // Position above if not enough space below and explicitly set to "top"
        // or if auto-positioning determines there's more space above
        const positionAbove =
            dropdownPosition === "top" ||
            (spaceBelow < estimatedDropdownHeight &&
                dropdownMeasurements.pageY > estimatedDropdownHeight);

        return {
            width: dropdownMeasurements.width,
            maxHeight,
            position: "absolute" as const,
            // Position horizontally - keep within screen bounds
            left: Math.max(
                10,
                Math.min(
                    dropdownMeasurements.pageX,
                    windowWidth - dropdownMeasurements.width - 10,
                ),
            ),
            // Position vertically based on available space
            ...(positionAbove
                ? { bottom: windowHeight - dropdownMeasurements.pageY }
                : { top: dropdownMeasurements.pageY + dropdownMeasurements.height }),
        };
    };

    return (
        <View style={{ zIndex }}>
            <Pressable
                ref={containerRef}
                style={({ pressed }) => [
                    styles.container,
                    containerStyle,
                    pressed && styles.pressedContainer,
                ]}
                disabled={disabled}
                onPress={toggleDropdown}
            >
                <WWText
                    color={selected ? getColor.grey4 : getColor.grey4}
                    style={[styles.displayText, { fontFamily: FontFamily.UrbanistSemiBold }, displayTextStyle]}
                    size={FontSize.Size.small_2x}
                    family={FontFamily.INTER.REGULAR}
                >
                    {selected ? selected.label : placeholder}
                </WWText>
                {renderArrow()}
            </Pressable>

            <Modal
                visible={visible}
                transparent={true}
                animationType="none"
                onRequestClose={closeDropdown}
            >
                <TouchableWithoutFeedback onPress={closeDropdown}>
                    <Animated.View style={[styles.modalOverlay, { opacity: fadeAnim }]}>
                        <TouchableWithoutFeedback>
                            <Animated.View
                                style={[
                                    styles.dropdown,
                                    getDropdownPosition(),
                                    {
                                        opacity: fadeAnim,
                                        transform: [
                                            { scale: scaleAnim },
                                            { translateY: slideAnim }
                                        ]
                                    }
                                ]}
                            >
                                {isSearch && (
                                    <WWView style={styles.searchContainer}>
                                        <IconComponent.SearchIcon color={getColor.grey4} height={18} width={18} />
                                        <TextInput
                                            style={styles.searchInput}
                                            placeholder={searchPlaceholder}
                                            placeholderTextColor={getColor.grey4}
                                            value={searchText}
                                            onChangeText={setSearchText}
                                            autoCorrect={false}
                                            autoCapitalize="none"
                                        />
                                        {searchText.length > 0 && (
                                            <Pressable onPress={() => setSearchText("")}>
                                                <IconComponent.CrossIcon color={getColor.black} height={18} width={18} />
                                            </Pressable>
                                        )}
                                    </WWView>
                                )}

                                {filteredItems.length > 0 ? (
                                    <WWFlatList
                                        data={filteredItems}
                                        renderItem={renderItem}
                                        keyExtractor={(item, index) => index.toString()}
                                        showCustomScrollIndicator={false}
                                        ItemSeparatorComponent={() => (
                                            <WWView style={styles.separator} />
                                        )}
                                        viewHeight={200}
                                    />
                                ) : (
                                    <WWView style={styles.noResults}>
                                        <WWText color={getColor.primaryIndigo100} style={{ fontFamily: FontFamily.UrbanistSemiBold }}>
                                            No matches found
                                        </WWText>
                                    </WWView>
                                )}
                            </Animated.View>
                        </TouchableWithoutFeedback>
                    </Animated.View>
                </TouchableWithoutFeedback>
            </Modal>
        </View>
    );
};

/**
 * Multiple Select Dropdown Component
 * Uses a modal approach to prevent nesting issues with ScrollView
 */
const WWMultipleSelectDropdown: React.FC<WWMultipleSelectDropdownProps> = ({
    placeholder,
    items,
    onSelect,
    selectedValues = [],
    containerStyle,
    isSearch = false,
    searchPlaceholder = "Search...",
    dropdownPosition = "bottom",
    zIndex = 100,
    dropdownWidth,
    maxHeight = 300,
    onDropdownOpen,
    onDropdownClose,
    disabled = false,
    dropdownTextStyle,
    displayTextStyle
}) => {
    const getColor = useColor();
    const [visible, setVisible] = useState<boolean>(false);
    const [searchText, setSearchText] = useState<string>("");
    const [filteredItems, setFilteredItems] = useState<DropdownItem[]>(items);
    const [selectedItems, setSelectedItems] = useState<DropdownItem[]>(
        items.filter((item) => selectedValues.includes(item.value)),
    );
    const [dropdownMeasurements, setDropdownMeasurements] = useState({
        width: 0,
        height: 0,
        pageX: 0,
        pageY: 0,
    });
    const styles = getButtonStyles(getColor);

    // Animation values
    const rotateAnim = useRef(new Animated.Value(0)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.8)).current;
    const slideAnim = useRef(new Animated.Value(-10)).current;

    // Reference to measure the dropdown container
    const containerRef = useRef<View>(null);

    useEffect(() => {
        // Update selected items if selectedValues changes
        const selectedItemsList = items.filter((item) =>
            selectedValues.includes(item.value),
        );
        setSelectedItems(selectedItemsList);
    }, [selectedValues, items]);

    useEffect(() => {
        // Filter items based on search text
        if (searchText) {
            const filtered = items.filter((item) =>
                item.label.toLowerCase().includes(searchText.toLowerCase()),
            );
            setFilteredItems(filtered);
        } else {
            setFilteredItems(items);
        }
    }, [searchText, items]);

    const toggleDropdown = (): void => {
        // Measure container for proper positioning
        if (containerRef.current) {
            containerRef.current.measure((x, y, width, height, pageX, pageY) => {
                setDropdownMeasurements({
                    width: dropdownWidth ? Number(dropdownWidth) : width,
                    height,
                    pageX,
                    pageY,
                });

                const newVisibleState = !visible;
                setVisible(newVisibleState);

                // Handle dropdown open/close events
                if (newVisibleState) {
                    if (onDropdownOpen) onDropdownOpen();
                } else {
                    if (onDropdownClose) onDropdownClose();
                }

                // Animate everything together
                if (newVisibleState) {
                    // Opening animation
                    Animated.parallel([
                        // Arrow rotation
                        Animated.timing(rotateAnim, {
                            toValue: 1,
                            duration: 300,
                            easing: Easing.bezier(0.4, 0.0, 0.2, 1),
                            useNativeDriver: true,
                        }),
                        // Fade in
                        Animated.timing(fadeAnim, {
                            toValue: 1,
                            duration: 250,
                            easing: Easing.out(Easing.quad),
                            useNativeDriver: true,
                        }),
                        // Scale up
                        Animated.timing(scaleAnim, {
                            toValue: 1,
                            duration: 300,
                            easing: Easing.bezier(0.175, 0.885, 0.32, 1.275),
                            useNativeDriver: true,
                        }),
                        // Slide in
                        Animated.timing(slideAnim, {
                            toValue: 0,
                            duration: 300,
                            easing: Easing.bezier(0.4, 0.0, 0.2, 1),
                            useNativeDriver: true,
                        }),
                    ]).start();
                } else {
                    // Closing animation
                    Animated.parallel([
                        // Arrow rotation back
                        Animated.timing(rotateAnim, {
                            toValue: 0,
                            duration: 250,
                            easing: Easing.bezier(0.4, 0.0, 0.2, 1),
                            useNativeDriver: true,
                        }),
                        // Fade out
                        Animated.timing(fadeAnim, {
                            toValue: 0,
                            duration: 200,
                            easing: Easing.in(Easing.quad),
                            useNativeDriver: true,
                        }),
                        // Scale down
                        Animated.timing(scaleAnim, {
                            toValue: 0.8,
                            duration: 200,
                            easing: Easing.in(Easing.quad),
                            useNativeDriver: true,
                        }),
                        // Slide out
                        Animated.timing(slideAnim, {
                            toValue: -10,
                            duration: 200,
                            easing: Easing.in(Easing.quad),
                            useNativeDriver: true,
                        }),
                    ]).start();
                }
            });
        }
    };

    const closeDropdown = (): void => {
        if (!visible) return;

        // Closing animation
        Animated.parallel([
            Animated.timing(rotateAnim, {
                toValue: 0,
                duration: 250,
                easing: Easing.bezier(0.4, 0.0, 0.2, 1),
                useNativeDriver: true,
            }),
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 200,
                easing: Easing.in(Easing.quad),
                useNativeDriver: true,
            }),
            Animated.timing(scaleAnim, {
                toValue: 0.8,
                duration: 200,
                easing: Easing.in(Easing.quad),
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: -10,
                duration: 200,
                easing: Easing.in(Easing.quad),
                useNativeDriver: true,
            }),
        ]).start(() => {
            // Reset search when closing
            setSearchText("");
            setVisible(false);

            if (onDropdownClose) onDropdownClose();
        });
    };

    const onItemPress = (item: DropdownItem): void => {
        // Toggle item selection
        let updatedSelection;
        const isSelected = selectedItems.some(
            (selectedItem) => selectedItem.value === item.value,
        );

        if (isSelected) {
            // Remove item if already selected
            updatedSelection = selectedItems.filter(
                (selectedItem) => selectedItem.value !== item.value,
            );
        } else {
            // Add item if not already selected
            updatedSelection = [...selectedItems, item];
        }

        setSelectedItems(updatedSelection);
        onSelect && onSelect(updatedSelection);
    };

    const renderItem = ({ item }: { item: DropdownItem }): React.JSX.Element => {
        const isItemSelected = selectedItems.some(
            (selectedItem) => selectedItem.value === item.value,
        );

        return (
            <Pressable
                style={({ pressed }) => [
                    styles.item,
                    isItemSelected && styles.selectedItem,
                    pressed && styles.pressedItem,
                ]}
                onPress={() => onItemPress(item)}
            >
                <WWView style={styles.itemContent}>
                    <WWText
                        style={[{ fontFamily: isItemSelected ? FontFamily.UrbanistBold : FontFamily.UrbanistSemiBold }, dropdownTextStyle]}
                        color={isItemSelected ? getColor.primaryIndigo100 : getColor.grey2}
                    >
                        {item.label}
                    </WWText>

                    {isItemSelected && (
                        <IconComponent.CheckMarkIcon />
                    )}
                </WWView>
            </Pressable>
        );
    };

    // Arrow rotation interpolation
    const rotate = rotateAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ["0deg", "180deg"],
    });

    // Custom arrow component with animation
    const renderArrow = (): React.JSX.Element => (
        <Animated.View style={[styles.arrowContainer, { transform: [{ rotate }] }]}>
            <IconComponent.DownArrow height={18} width={18} color={getColor.grey3} />
        </Animated.View>
    );

    // Display text for selected items
    const getDisplayText = (): string => {
        if (selectedItems.length === 0) return placeholder;
        if (selectedItems.length === 1) return selectedItems[0].label;
        return `${selectedItems[0].label} +${selectedItems.length - 1} more`;
    };

    // Calculate dropdown position
    const getDropdownPosition = () => {
        const windowHeight = Dimensions.get("window").height;
        const windowWidth = Dimensions.get("window").width;

        // Determine if there's enough space below
        const spaceBelow =
            windowHeight - dropdownMeasurements.pageY - dropdownMeasurements.height;
        const actionBarHeight = selectedItems.length > 0 ? 60 : 0;
        const estimatedDropdownHeight = Math.min(
            filteredItems.length * 50 + (isSearch ? 50 : 0) + actionBarHeight,
            maxHeight,
        );

        // Position above if not enough space below and explicitly set to "top"
        // or if auto-positioning determines there's more space above
        const positionAbove =
            dropdownPosition === "top" ||
            (spaceBelow < estimatedDropdownHeight &&
                dropdownMeasurements.pageY > estimatedDropdownHeight);

        return {
            width: dropdownMeasurements.width,
            maxHeight,
            position: "absolute" as const,
            // Position horizontally - keep within screen bounds
            left: Math.max(
                10,
                Math.min(
                    dropdownMeasurements.pageX,
                    windowWidth - dropdownMeasurements.width - 10,
                ),
            ),
            // Position vertically based on available space
            ...(positionAbove
                ? { bottom: windowHeight - dropdownMeasurements.pageY }
                : { top: dropdownMeasurements.pageY + dropdownMeasurements.height }),
        };
    };

    return (
        <View style={{ zIndex }}>
            <Pressable
                ref={containerRef}
                style={({ pressed }) => [
                    styles.container,
                    containerStyle,
                    pressed && styles.pressedContainer,
                ]}
                disabled={disabled}
                onPress={toggleDropdown}
            >
                <WWText
                    color={selectedItems.length > 0 ? getColor.grey2 : getColor.grey5}
                    style={[styles.displayText, { fontFamily: FontFamily.UrbanistSemiBold }, displayTextStyle]}
                >
                    {getDisplayText()}
                </WWText>
                {renderArrow()}
            </Pressable>

            <Modal
                visible={visible}
                transparent={true}
                animationType="none"
                onRequestClose={closeDropdown}
            >
                <TouchableWithoutFeedback onPress={closeDropdown}>
                    <Animated.View style={[styles.modalOverlay, { opacity: fadeAnim }]}>
                        <TouchableWithoutFeedback>
                            <Animated.View
                                style={[
                                    styles.dropdown,
                                    getDropdownPosition(),
                                    {
                                        opacity: fadeAnim,
                                        transform: [
                                            { scale: scaleAnim },
                                            { translateY: slideAnim }
                                        ]
                                    }
                                ]}
                            >
                                {isSearch && (
                                    <WWView style={styles.searchContainer}>
                                        <IconComponent.SearchIcon color={getColor.grey3} height={18} width={18} />
                                        <TextInput
                                            style={styles.searchInput}
                                            placeholder={searchPlaceholder}
                                            placeholderTextColor={getColor.grey3}
                                            value={searchText}
                                            onChangeText={setSearchText}
                                            autoCorrect={false}
                                            autoCapitalize="none"
                                        />
                                        {searchText.length > 0 && (
                                            <Pressable onPress={() => setSearchText("")}>
                                                <IconComponent.CrossIcon color={getColor.grey3} height={18} width={18} />
                                            </Pressable>
                                        )}
                                    </WWView>
                                )}

                                {filteredItems.length > 0 ? (
                                    <WWFlatList
                                        data={filteredItems}
                                        renderItem={renderItem}
                                        keyExtractor={(item, index) => index.toString()}
                                        showCustomScrollIndicator={true}
                                        ItemSeparatorComponent={() => (
                                            <WWView style={styles.separator} />
                                        )}
                                        viewHeight={200}
                                    />
                                ) : (
                                    <WWView style={styles.noResults}>
                                        <WWText style={{ fontFamily: FontFamily.UrbanistSemiBold }} color={getColor.primaryIndigo100}>
                                            No matches found
                                        </WWText>
                                    </WWView>
                                )}

                                {selectedItems.length > 0 && (
                                    <WWView style={styles.actionContainer}>
                                        <Pressable
                                            style={[
                                                styles.actionButton,
                                                { backgroundColor: getColor.primaryIndigo70 },
                                            ]}
                                            onPress={closeDropdown}
                                        >
                                            <WWText
                                                style={{ fontFamily: FontFamily.UrbanistSemiBold }}
                                                color={getColor.grey4}
                                            >
                                                Done ({selectedItems.length})
                                            </WWText>
                                        </Pressable>
                                    </WWView>
                                )}
                            </Animated.View>
                        </TouchableWithoutFeedback>
                    </Animated.View>
                </TouchableWithoutFeedback>
            </Modal>
        </View>
    );
};


const getButtonStyles = (Colors: any) =>
    StyleSheet.create({
        container: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: 12,
            paddingBottom: 12,
            paddingStart: 20,
            paddingEnd: 20,
            borderWidth: 1,
            borderColor: Colors.grey4,
            borderRadius: 10,
            backgroundColor: Colors.white,
        },
        pressedContainer: {
            backgroundColor: Colors.grey7,
        },
        displayText: {
            flex: 1,
        },
        arrowContainer: {
            justifyContent: "center",
            alignItems: "center"
        },
        modalOverlay: {
            flex: 1,
            backgroundColor: "transparent",
        },
        dropdown: {
            backgroundColor: Colors.white,
            shadowColor: Colors.black,
            shadowRadius: 4,
            shadowOffset: { height: 0, width: 0 },
            shadowOpacity: 0.2,
            elevation: 5,
            borderRadius: 15,
            overflow: "hidden",
        },
        searchContainer: {
            flexDirection: "row",
            alignItems: "center",
            paddingStart: 15,
            paddingEnd: 15,
            paddingTop: 12,
            paddingBottom: 12,
            borderBottomWidth: 1,
            borderBottomColor: Colors.grey3,
            backgroundColor: Colors.grey2,
        },
        searchIcon: {
            marginEnd: 10,
        },
        searchInput: {
            flex: 1,
            fontSize: useFontSize(16),
            color: Colors.grey1,
            padding: 0,
        },
        item: {
            paddingStart: 20,
            paddingEnd: 20,
            paddingTop: 15,
            paddingBottom: 15,
        },
        itemContent: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center"
        },
        pressedItem: {
            backgroundColor: Colors.white,
        },
        selectedItem: {
            backgroundColor: Colors.white,
        },
        separator: {
            height: 1,
            // backgroundColor: Colors.grey3,
            marginStart: 15,
            marginEnd: 15,
        },
        noResults: {
            paddingTop: 20,
            paddingBottom: 20,
            paddingStart: 20,
            paddingEnd: 20,
            alignItems: "center",
        },
        actionContainer: {
            borderTopWidth: 1,
            borderTopColor: Colors.grey3,
            paddingTop: 15,
            paddingBottom: 15,
            paddingStart: 15,
            paddingEnd: 15,
            alignItems: "center",
        },
        actionButton: {
            paddingTop: 10,
            paddingBottom: 10,
            paddingStart: 20,
            paddingEnd: 20,
            borderRadius: 8,
            alignItems: "center",
            justifyContent: "center",
            minWidth: 120,
        },
    });

// Usage example in a ScrollView component:

// import { ScrollView } from 'react-native';

// export const YourComponent = () => {
//   const [selectedValue, setSelectedValue] = useState<string | undefined>(undefined);
//   const [selectedValues, setSelectedValues] = useState<string[]>([]);

//   const items = [
//     { label: 'Option 1', value: 'option1' },
//     { label: 'Option 2', value: 'option2' },
//     { label: 'Option 3', value: 'option3' },
//     // more items...
//   ];

//   return (
//     <ScrollView>
//       <WWSingleSelectDropdown
//         placeholder="Select an option"
//         items={items}
//         selectedValue={selectedValue}
//         onSelect={(item) => setSelectedValue(item.value)}
//         isSearch={true}
//       />

//       <WWMultipleSelectDropdown
//         placeholder="Select multiple options"
//         items={items}
//         selectedValues={selectedValues}
//         onSelect={(items) => setSelectedValues(items.map(item => item.value))}
//         isSearch={true}
//       />

//       {/* Other content in your ScrollView */}
//     </ScrollView>
//   );
// };


export { WWSingleSelectDropdown, WWMultipleSelectDropdown };