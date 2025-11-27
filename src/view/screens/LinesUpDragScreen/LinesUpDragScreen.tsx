import { View, Text } from 'react-native'
import React, { useEffect, useRef, useState } from 'react'
import { useStylesheet } from '../../../controller';
import { LinesUpDragScreenStyle } from './Style';
import { WWActionSheetRef, WWView } from '../../components';
import { GradientCard, Header } from '../../sections';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import DraggableFlatList, { RenderItemParams, ScaleDecorator } from 'react-native-draggable-flatlist';
import { useSoftballRulesEngine } from '../../../hooks/useSoftballRulesEngine';
import AddPlayerSheet from '../AddPlayerSheet/AddPlayerSheet';

export default function LinesUpDragScreen() {
    const { gameState, getAvailablePositions, updatePlayer } = useSoftballRulesEngine();
    const [players, setPlayers] = useState<any>([...gameState.lineup]);
    const styles = useStylesheet(LinesUpDragScreenStyle);
    const [editUserData, setEditUserData] = useState()
    const editSheetRef = useRef<WWActionSheetRef>(null);

    useEffect(()=>{
        setPlayers(gameState.lineup)
    },[gameState.lineup])


    const renderItem = ({ item, drag, isActive }: RenderItemParams<any>) => {
        return (
            <ScaleDecorator>
                <GradientCard
                    id={item.id}
                    title={item.player}
                    playingPosition={`Playing: ${item.position}`}
                    originalPosition={`Original: ${item.originalPosition}`}
                    number={item.battingOrder}
                    variant={item.position == "FLEX" ? "orange" : item.position == "DP" ? "blue" : item.position == "BENCH" ? "grey" : "white"}
                    showKebabIcon={true}
                    showButton={false}
                    showAvatar={true}
                    onEdit={(id) => {
                        editSheetRef.current?.show()
                        const filterData = gameState.lineup.filter(ele => ele.id == id)
                        setEditUserData(filterData[0]);

                    }}
                    onDelete={() => { }}
                    notAllowedDelete={true}
                    // Add long press to the entire card for dragging
                    onLongPress={drag}
                    isActive={isActive}
                />
            </ScaleDecorator>
        );
    };
    return (
        <WWView style={{ flex: 1, backgroundColor: "white" }}>
            <Header
                title='Reorder Players'
                isBack={true}
            />

            <WWView
                style={{ flex: 1 }}
            >
                <GestureHandlerRootView >
                    <DraggableFlatList
                        key={players?.map((p: any) => p.id).join('-')}
                        data={players}
                        keyExtractor={(item) => item.id}
                        renderItem={renderItem}
                        onDragEnd={({ data, from, to }) => {
                            if (from === to) return;
                            // Get the original array before library's reorder
                            // We need to perform a SWAP, not a reorder
                            const newPlayers = [...players];

                            // Swap using temp variable
                            const temp = newPlayers[from];
                            newPlayers[from] = newPlayers[to];
                            newPlayers[to] = temp;

                            // Update positions
                            newPlayers[from] = { ...newPlayers[from], position: from + 1 };
                            newPlayers[to] = { ...newPlayers[to], position: to + 1 };

                            setPlayers(newPlayers);
                        }}
                        extraData={players}
                        showsVerticalScrollIndicator={false}
                        activationDistance={120}
                        autoscrollThreshold={100}
                        autoscrollSpeed={200}
                        contentContainerStyle={{
                            paddingHorizontal: 16,
                            paddingVertical: 8,
                            backgroundColor: '#fff',
                            borderBottomLeftRadius: 25,
                            borderBottomRightRadius: 25
                        }}
                    />
                </GestureHandlerRootView>
            </WWView>


            <AddPlayerSheet
                ref={editSheetRef}
                isEdited={true}
                userdata={editUserData}
                dropdownItems={getAvailablePositions()}
                onSubmit={(playerData) => {
                    updatePlayer(editUserData.id, { name: playerData.player });
                    setEditUserData(null);
                }}
            />
        </WWView>

    )
}