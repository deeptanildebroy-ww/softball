import React, { forwardRef } from "react";
import ModalHeader from "../../sections/ModalHeader/ModalHeader";
import { ImageName } from "../../../assets";
import { 
  WWBlankSpace, WWButton, WWImage, 
  WWSingleSelectDropdown, WWText, WWTextInput, WWView 
} from "../../components";
import WWActionSheet from "../../components/ui/WWActionSheet";

const AddPlayerSheet = forwardRef(({ dropdownItems, onSubmit }, sheetRef) => {
    return (
        <WWActionSheet ref={sheetRef}>
            <ModalHeader
                title="Add Player"
                onClose={() => sheetRef?.current?.hide()}
            />

            <WWView style={{ padding: 16 }}>
                <WWView>
                    <WWText>Player Name</WWText>
                    <WWTextInput placeholder="Type Player Name" />
                </WWView>

                <WWBlankSpace height={10} />

                <WWView>
                    <WWText>Fielding Position</WWText>
                    <WWSingleSelectDropdown
                        placeholder="Select Fielding Position"
                        items={dropdownItems}
                        containerStyle={{ borderColor: "#DFE2F3", height: 50 }}
                    />
                </WWView>

                <WWBlankSpace height={10} />

                <WWView>
                    <WWText>Original Position</WWText>
                    <WWSingleSelectDropdown
                        placeholder="Select Original Position"
                        items={dropdownItems}
                        containerStyle={{ borderColor: "#DFE2F3", height: 50 }}
                    />
                </WWView>

                <WWBlankSpace height={25} />

                <WWButton
                    type="filled"
                    label="ADD PLAYER"
                    rightIcon={<WWImage source={ImageName.add} height={30} width={30} tintColor="white" />}
                    onPress={() => {
                        onSubmit?.();               // Trigger callback
                        sheetRef?.current?.hide();  // Close sheet
                    }}
                    style={{ height: 50 }}
                />
            </WWView>
        </WWActionSheet>
    );
});

export default AddPlayerSheet;
