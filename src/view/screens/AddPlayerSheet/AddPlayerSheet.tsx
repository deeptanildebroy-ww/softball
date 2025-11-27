import React, { forwardRef, useRef, useImperativeHandle, useEffect } from "react";
import ModalHeader from "../../sections/ModalHeader/ModalHeader";
import { ImageName } from "../../../assets";
import {
    WWBlankSpace, WWButton, WWImage,
    WWSingleSelectDropdown, WWText, WWTextInput, WWView,
    WWActionSheetRef
} from "../../components";
import WWActionSheet from "../../components/ui/WWActionSheet";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useKeyboardHeight } from "../../../hooks";

interface AddPlayerSheetProps {
    dropdownItems: { label: string; value: string }[];
    onSubmit?: (values: { player: string; position: string }) => void;
    isEdited?: Boolean,
    userdata?: any
}

const AddPlayerSheet = forwardRef<WWActionSheetRef, AddPlayerSheetProps>(({ dropdownItems, onSubmit, isEdited, userdata }, ref) => {
    const internalRef = useRef<WWActionSheetRef>(null);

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
            player: Yup.string().required('**Player name is required'),
            position: isEdited
                ? Yup.string().optional() // when editing → not required
                : Yup.string().required("**Fielding position is required"),
        }),
        onSubmit(values) {
            console.log("Formik errors:", formik.errors);
            console.log("Formik touched:", formik.touched);
            console.log("Player data submitted:", values);
            onSubmit?.(values);
            formik.resetForm();
            internalRef.current?.hide();
        }
    });


    useEffect(() => {
        if (userdata) {
            formik.setFieldValue("player", userdata.player)
        }
    }, [isEdited, userdata])



    return (
        <WWActionSheet ref={internalRef}>
            <ModalHeader
                title={isEdited ? "Edit Player" : "Add Player"}
                onClose={() => internalRef.current?.hide()}
            />

            <WWView style={{ padding: 16 }}>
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
                    <>
                        <WWBlankSpace height={10} />

                        <WWView>
                            <WWText>Fielding Position</WWText>
                            <WWSingleSelectDropdown
                                placeholder="Select Fielding Position"
                                items={dropdownItems}
                                containerStyle={{ borderColor: "#DFE2F3", height: 50 }}
                                selectedValue={formik.values.position}
                                onSelect={value => {
                                    formik.setFieldValue('position', value.label);
                                }}
                            />
                            {formik.touched.position && formik.errors.position && (
                                <WWText style={{ color: 'red', fontSize: 9 }}>
                                    {formik.errors.position}
                                </WWText>
                            )}
                        </WWView>

                        <WWBlankSpace height={10} />
                    </>
                )}



                {/* <WWView>
                    <WWText>Original Position</WWText>
                    <WWSingleSelectDropdown
                        placeholder="Select Original Position"
                        selectedValue={formik.values.originalPosition}
                        items={dropdownItems}
                        onSelect={value => {
                            formik.setFieldValue('originalPosition', value.label);
                        }}
                        containerStyle={{ borderColor: "#DFE2F3", height: 50 }}
                    />
                    {formik.touched.originalPosition && formik.errors.originalPosition && (
                        <WWText style={{ color: 'red', fontSize: 9 }}>
                            {formik.errors.originalPosition}
                        </WWText>
                    )}
                </WWView> */}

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
        </WWActionSheet>
    );
});

export default AddPlayerSheet;
