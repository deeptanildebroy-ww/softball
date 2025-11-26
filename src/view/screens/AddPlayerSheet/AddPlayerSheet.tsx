import React, { forwardRef, useRef, useImperativeHandle } from "react";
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

interface AddPlayerSheetProps {
    dropdownItems: { label: string; value: string }[];
    onSubmit?: (values: { playerName: string; fieldingPosition: string }) => void;
}

const AddPlayerSheet = forwardRef<WWActionSheetRef, AddPlayerSheetProps>(({ dropdownItems, onSubmit }, ref) => {
    const internalRef = useRef<WWActionSheetRef>(null);

    useImperativeHandle(ref, () => ({
        show: () => internalRef.current?.show(),
        hide: () => internalRef.current?.hide(),
        setModalVisible: (visible: boolean) => internalRef.current?.setModalVisible(visible),
    }));

    const formik = useFormik({
        initialValues: {
            playerName: '',
            fieldingPosition: '',
        },
        validationSchema: Yup.object().shape({
            playerName: Yup.string().required('**Player name is required'),
            fieldingPosition: Yup.string().required('**Fielding position is required'),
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

    return (
        <WWActionSheet ref={internalRef}>
            <ModalHeader
                title="Add Player"
                onClose={() => internalRef.current?.hide()}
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
