import React, { forwardRef } from "react";
import ModalHeader from "../../sections/ModalHeader/ModalHeader";
import { ImageName } from "../../../assets";
import {
    WWBlankSpace, WWButton, WWImage,
    WWSingleSelectDropdown, WWText, WWTextInput, WWView
} from "../../components";
import WWActionSheet from "../../components/ui/WWActionSheet";
import { useFormik } from "formik";
import * as Yup from "yup";

const AddPlayerSheet = forwardRef(({ dropdownItems, onSubmit }, sheetRef) => {
    const formik = useFormik({
        initialValues: {
            playerName: '',
            fieldingPosition: '',
            originalPosition: '',
        },
        validationSchema: Yup.object().shape({
            playerName: Yup.string().required('**Player name is required'),
            fieldingPosition: Yup.string().required('**Fielding position is required'),
            originalPosition: Yup.string().required('**Original position is required'),
        }),
        onSubmit(values) {
            console.log("Formik errors:", formik.errors);
            console.log("Formik touched:", formik.touched);
            console.log(values);
            onSubmit?.();
            sheetRef?.current?.hide();
        }
    });

    return (
        <WWActionSheet ref={sheetRef}>
            <ModalHeader
                title="Add Player"
                onClose={() => sheetRef?.current?.hide()}
            />

            <WWView style={{ padding: 16 }}>
                <WWView>
                    <WWText>Player Name</WWText>
                    <WWTextInput
                        placeholder="Type Player Name"
                        value={formik.values.playerName}
                        onChangeText={formik.handleChange('playerName')}
                        onBlur={formik.handleBlur('playerName')}
                        error={formik.touched.playerName ? formik.errors.playerName : undefined}
                    />
                </WWView>

                <WWBlankSpace height={10} />

                <WWView>
                    <WWText>Fielding Position</WWText>
                    <WWSingleSelectDropdown
                        placeholder="Select Fielding Position"
                        items={dropdownItems}
                        containerStyle={{ borderColor: "#DFE2F3", height: 50 }}
                        selectedValue={formik.values.fieldingPosition}
                        onSelect={value => {
                            formik.setFieldValue('fieldingPosition', value.label);
                        }}
                    />
                    {formik.touched.fieldingPosition && formik.errors.fieldingPosition && (
                        <WWText style={{ color: 'red', fontSize: 9 }}>
                            {formik.errors.fieldingPosition}
                        </WWText>
                    )}
                </WWView>

                <WWBlankSpace height={10} />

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

                <WWButton
                    type="filled"
                    label="ADD PLAYER"
                    rightIcon={<WWImage source={ImageName.add} height={30} width={30} tintColor="white" />}
                    onPress={() => {
                        formik.handleSubmit();
                    }}
                    style={{ height: 50 }}
                />
            </WWView>
        </WWActionSheet>
    );
});

export default AddPlayerSheet;
