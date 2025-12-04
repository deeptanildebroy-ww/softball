import React, { forwardRef, useRef, useImperativeHandle, useEffect } from "react";
import ModalHeader from "../../sections/ModalHeader/ModalHeader";
import { ImageName } from "../../../assets";
import {
    WWBlankSpace, WWButton, WWImage,
    WWSingleSelectDropdown, WWText, WWTextInput, WWView,
    WWActionSheetRef,
    WWAnimatedView
} from "../../components";
import WWActionSheet from "../../components/ui/WWActionSheet";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useFontSize, useKeyboardHeight } from "../../../hooks";
import ActionSheet, { ActionSheetRef } from "react-native-actions-sheet";
import { FontFamily } from "../../../assets/fonts";
import { FontSize } from "../../../constants";

interface AddPlayerSheetProps {
    dropdownItems: { label: string; value: string }[];
    onSubmit?: (values: { player: string; position: string }) => void;
    isEdited?: Boolean,
    userdata?: any
}

const AddPlayerSheet = forwardRef<WWActionSheetRef, AddPlayerSheetProps>(({ dropdownItems, onSubmit, isEdited, userdata }, ref) => {
    // const internalRef = useRef<WWActionSheetRef>(null);
    const internalRef = useRef<ActionSheetRef>(null);

    const errortextSize = useFontSize(FontSize.Size.small_2x);

    useImperativeHandle(ref, () => ({
        show: () => internalRef.current?.show(),
        hide: () => internalRef.current?.hide(),
        setModalVisible: (visible: boolean) => internalRef.current?.setModalVisible(visible),
    }));
    // const keyboardHeight = useKeyboardHeight();

    const formik = useFormik({
        initialValues: {
            player: '',
            position: '',
        },
        validationSchema: Yup.object().shape({
            player: Yup.string().required('Player name is required'),
            position: isEdited
                ? Yup.string().optional() // when editing → not required
                : Yup.string().required("Fielding position is required"),
        }),
        onSubmit(values) {
            console.log("Formik errors:", formik.errors);
            console.log("Formik touched:", formik.touched);
            console.log("Player data submitted:", values);
            onSubmit?.(values);
            formik.resetForm();
            internalRef.current?.hide();
        },
    });


    useEffect(() => {
        if (userdata) {
            formik.setFieldValue("player", userdata.player)
        }
    }, [isEdited, userdata])



    return (
        <ActionSheet ref={internalRef} containerStyle={{ borderTopLeftRadius: 22, borderTopRightRadius: 22 , backgroundColor : 'white'}} >
            <ModalHeader
                title={isEdited ? "Edit Player" : "Add Player"}
                onClose={() => internalRef.current?.hide()}
            />

            <WWView style={{ padding: 16, backgroundColor: "white" }}>
                <WWView>
                    <WWText>Player Name</WWText>
                    <WWTextInput
                        placeholder="Type Player Name"
                        value={formik.values.player}
                        onChangeText={formik.handleChange('player')}
                        onBlur={formik.handleBlur('player')}
                        error={formik.touched.player ? formik.errors.player : undefined}
                    />
                </WWView>


                {!isEdited && (
                    <WWView>
                        <WWBlankSpace height={10} />

                        <WWView>
                            <WWText style={{marginBottom:8}}>Select Position</WWText>
                            <WWSingleSelectDropdown
                                dropdownPosition="top"
                                placeholder="Select Fielding Position"
                                items={dropdownItems}
                                containerStyle={{ borderColor: "#DFE2F3", height: 50 }}
                                selectedValue={formik.values.position}
                                onSelect={value => {
                                    formik.setFieldValue('position', value.label);
                                }}
                            />
                {formik.touched.position && formik.errors.position && (
                  <WWAnimatedView>
                    <WWText
                      style={[
                        {
                          fontFamily: FontFamily.INTER.REGULAR,
                          marginTop: 4,
                          marginLeft: 4,
                        }, ,
                        {
                          color: "#E90000",
                          fontSize: errortextSize,
                        }
                      ]}
                    >
                      {formik.errors.position}
                    </WWText>
                  </WWAnimatedView>
                )}
                        </WWView>

                        <WWBlankSpace height={10} />
                    </WWView>
                )}

                <WWBlankSpace height={10} />

                {isEdited ? <WWButton
                    type="filled"
                    label={"UPDATE PLAYER"}
                    onPress={() => {
                        formik.handleSubmit();
                    }}
                    style={{ height: 50, justifyContent: "center", alignItems: "center" }}
                /> : <WWButton
                    type="filled"
                    label={"ADD PLAYER"}
                    rightIcon={<WWImage source={ImageName.add} height={30} width={30} tintColor="white" />}
                    onPress={() => {
                        formik.handleSubmit();
                    }}
                    style={{ height: 50 }}
                />}


            </WWView>
            <WWBlankSpace height={10} />
        </ActionSheet>
    );
});

export default AddPlayerSheet;
