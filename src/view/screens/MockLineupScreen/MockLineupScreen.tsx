import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useStylesheet } from '../../../controller';
import { WWActionSheetRef, WWButton, WWView } from '../../components';
import { GradientCard, Header } from '../../sections';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import DraggableFlatList, { RenderItemParams, ScaleDecorator } from 'react-native-draggable-flatlist';
import { useSoftballRulesEngine } from '../../../hooks/useSoftballRulesEngine';
import AddPlayerSheet from '../AddPlayerSheet/AddPlayerSheet';
import { MockUpLinesUpDragScreenStyle } from './Style';
import { mmkvStorage, StorageController } from '../../../store/mmkv/StorageController';
import { PersistanceStorageKey } from '../../../store/mmkv/PersistanceStorageKey';
import { MOCK_INITIAL_STATE } from '../../../model/data/constants';
import { FontFamily } from '../../../assets/fonts';
import { FontSize } from '../../../constants';
import LottieView from 'lottie-react-native';
import { AnimatedFile } from '../../../assets';
import { useNavigation } from '@react-navigation/native';
import { Screens } from '../../../types';
import { Alert } from 'react-native';

export default function MockLineUpScreen() {
    const { getAvailablePositions, updatePlayer , setGameState} = useSoftballRulesEngine();
    const navigation = useNavigation<any>();
    const [players, setPlayers] = useState<any>(() => {
        const savedData = mmkvStorage.getString(PersistanceStorageKey.MOCKUP_LINEUP_STATE);
        if (savedData) {
            try {
                console.log('====================================');
                console.log('LOADED FROM MMKV');
                console.log(savedData);
                console.log('====================================');
                return JSON.parse(savedData);
            } catch (e) {
                console.error("Failed to parse saved game", e);
                return MOCK_INITIAL_STATE;
            }
        }
        return MOCK_INITIAL_STATE;
    });
    const styles = useStylesheet(MockUpLinesUpDragScreenStyle);
    const [editUserData, setEditUserData] = useState()
    const editSheetRef = useRef<WWActionSheetRef>(null);

      const saveGame = useCallback((newPlayers: any) => {
        setPlayers(newPlayers);
        StorageController.SET_DATA(
          PersistanceStorageKey.MOCKUP_LINEUP_STATE,
          JSON.stringify(newPlayers)
        );
      }, []);
    
      // Variant helper
      const getVariant = useCallback((type: string) => {
        if (type === 'DP') return 'blue';
        if (type === 'FLEX') return 'orange';
        if (type === 'BENCH') return 'grey';
        return 'white';
      }, []);

    const updatePlayerName = useCallback((playerId: string, newName: string) => {
        // 1. Create a new array with the updated player name
        const updatedPlayers = players.map((p) => {
            if (p.id === playerId) {
                return { ...p, player: newName };
            }
            return p;
        });

        // 2. Update State
        setPlayers(updatedPlayers);

        // 3. Persist to Storage
        StorageController.SET_DATA(
            PersistanceStorageKey.MOCKUP_LINEUP_STATE,
            JSON.stringify(updatedPlayers)
        );
    }, [players]);
    
    
      // Render active player
    const renderActiveItem = useCallback(({ item, drag, isActive }: RenderItemParams<any>) => {
        const displayPosition = item.fielding && item.position
            ? item.position
            : item.type === 'DP' ? 'DP (Bat Only)' : item.type === 'BENCH' ? 'BENCH' : 'FLEX (Field)';

        return (
            <ScaleDecorator>
                <WWView>
                    <GradientCard
                        id={item.id}
                        title={item.player}
                        playingPosition={`Playing: ${item.position}`}
                        originalPosition={`Original: ${item.originalPosition}`}
                        number={item.battingOrder}
                        variant={getVariant(item.type)}
                        showKebabIcon={true}
                        onEdit={(id) => {
                            console.log('====================================');
                            console.log('EDIT',id);
                            console.log('====================================');

                            editSheetRef.current?.show();
                            const filterData = players.filter(ele => ele.id == id)
                            setEditUserData(filterData[0]);
                            // console.log('EDIT', id);
                        }}
                        notAllowedDelete={true}
                        showButton={false}
                        showAvatar={true}
                        onLongPress={drag}
                        isActive={isActive}
                    />
                </WWView>
            </ScaleDecorator>
        );
    }, [getVariant]);
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <WWView style={{ flex: 1, backgroundColor: "white" }}>

                {/* Header */}
                <Header
                    title='Mock Lineup'
                    isBack={true}
                />

                {/* Draggable List Area */}
                <WWView style={{ flex: 1 }}>
                    <DraggableFlatList
                        data={players}
                        keyExtractor={(item) => item.id}
                        renderItem={renderActiveItem}
                        onDragEnd={({ data, from, to }) => {
                            if (from === to) return;


                            console.log('====================================');
                            console.log('data',data);
                            console.log('====================================');

                            const playerMoving = players[from];
                            const playerDisplaced = players[to];

                            console.log('====================================');
                            console.log('playerMoving', playerMoving);
                            console.log('playerDisplaced', playerDisplaced);
                            console.log('====================================');


                            if (playerMoving.type === 'FLEX' && playerDisplaced.type !== 'DP') {
                              Alert.alert("Invalid Move", "FLEX can only swap positions with the DP.");
                              return;
                            }
                            if (playerDisplaced.type === 'FLEX' && playerMoving.type !== 'DP') {
                              Alert.alert("Invalid Move", "Only the DP can swap into the FLEX position.");
                              return;
                            }

                            // --- 2. SWAP LOGIC ---
                            // This keeps the array size the same but swaps the 'battingOrder' property
                            const newPlayers = players.map((p) => {
                                if (p.id === playerMoving.id) {
                                    return { ...p, battingOrder: playerDisplaced.battingOrder };
                                }
                                if (p.id === playerDisplaced.id) {
                                    return { ...p, battingOrder: playerMoving.battingOrder };
                                }
                                return p;
                            });

                            // --- 3. SPECIAL CASE LOGIC (Optional) ---
                            /* 
                            if (playerMoving.type === 'FLEX' && playerDisplaced.type === 'DP') {
                               // Logic to set Flex to batting=true, DP to inactive, etc.
                            }
                            */

                            console.log('====================================');
                            console.log('SWAPPED', playerMoving.player, 'with', playerDisplaced.player);
                            console.log('NEW PLAYERS');
                            console.log(newPlayers);
                            console.log('====================================');

                            // --- 4. SORT & SAVE ---
                            // We must sort the array so the UI index matches the battingOrder for the next drag
                            const sortedPlayers = newPlayers.sort((a, b) => a.battingOrder - b.battingOrder);

                            // Update local state for immediate UI feedback
                            setPlayers(sortedPlayers);

                            // Persist to parent/storage
                            if (saveGame) saveGame(sortedPlayers);
                        }}
                        showsVerticalScrollIndicator={false}
                        activationDistance={20} // Lowered for better responsiveness
                        autoscrollThreshold={100}
                        autoscrollSpeed={200}
                        contentContainerStyle={{
                            paddingHorizontal: 16,
                            paddingVertical: 8,
                            paddingBottom: 20, // Extra padding at bottom of list content
                            backgroundColor: '#fff',
                        }}
                    />
                </WWView>

                {/* Sticky Footer Button */}
                <WWView style={{
                    paddingHorizontal: 16,
                    paddingTop: 16,
                    paddingBottom: 32, // Safe area / Bottom spacing
                    backgroundColor: '#fff',
                }}>
                    <WWButton
                        label="SUBMIT"
                        labelStyle={{
                            fontFamily: FontFamily.OSWALD.MEDIUM,
                            fontSize: FontSize.Size.small_4x,
                            fontWeight: '500'
                        }}
                        type="filled"
                        size="medium"
                        rightIcon={
                            <LottieView
                                style={{
                                    height: 24,
                                    width: 24,
                                }}
                                source={AnimatedFile.WhiteArrow}
                                autoPlay
                                loop
                            />
                        }
                        onPress={() => {
                            // navigation.navigate(Screens.Welcome);
                        }}
                    />
                </WWView>

                {/* Edit Sheet */}
                {/* <AddPlayerSheet
                    ref={editSheetRef}
                    isEdited={true}
                    userdata={editUserData}
                    dropdownItems={[]} // Pass your positions here
                    onSubmit={(playerData: any) => {
                        // Implement update logic here
                        // updatePlayer(editUserData.id, { name: playerData.player });
                        // setEditUserData(null);
                    }}
                /> */}
                <AddPlayerSheet
                    ref={editSheetRef}
                    isEdited={true}
                    userdata={editUserData}
                    dropdownItems={getAvailablePositions()}
                    onSubmit={(playerData) => {
                        if (editUserData) {
                            updatePlayerName(editUserData.id, playerData.player);

                            // Close sheet and clear selection
                            editSheetRef.current?.hide();
                            setEditUserData(null);
                        }
                    }}
                />

            </WWView>
        </GestureHandlerRootView>
    )
}