import React, { useState, useImperativeHandle, forwardRef } from 'react';
import { useNavigation, StackActions } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useStylesheet, wp, hp } from '../../../controller';
import { ColorName, useColor } from '../../../model';
import { ScreenParamList, Screens } from '../../../types';
import {
  WWAnimatedView,
  WWBlankSpace,
  WWButton,
  WWImage,
  WWLinearGradient,
  WWModal,
  WWPressable,
  WWScrollView,
  WWText,
  WWView,
  WWFlatList
} from '../../components';

import { FontFamily } from '../../../assets/fonts';
import { FontSize } from '../../../constants';
import { useDimensions, useFontSize } from '../../../hooks';
import { ImageStyle, StyleProp, ViewStyle, TextStyle } from 'react-native';
import { IconComponent } from '../../../assets';
import { substitutionModalStyles } from './Style';

// --- Types ---
export interface Player {
  id: string;
  name: string;
  jerseyNumber: number;
  position: string;
  avatar?: any;
  isPlaying: boolean;
  stats: {
    minutesPlayed: number;
    goals: number;
    assists: number;
  };
}

export interface SubstitutionData {
  teamId: string;
  sportType: 'soccer' | 'basketball' | 'volleyball';
  players: Player[];
  maxSubstitutions: number;
  usedSubstitutions: number;
}

export interface SubModalAction {
  label: string;
  type?: 'primary' | 'secondary' | 'danger';
  onPress: () => void;
  disabled?: boolean;
}

export interface SubModalCardContent {
  title: string;
  subtitle?: string;
  bulletPoints?: string[];
  summary?: string;
}

export interface SubstitutionModalProps {
  mode: 'substitution' | 'card';
  card?: SubModalCardContent;
  actions?: SubModalAction[];
  substitutionData?: SubstitutionData;
}

export type SubstitutionModalRef = {
  open: (props: SubstitutionModalProps) => void;
  close: () => void;
};

// --- Main Component ---
const SubstitutionModal = forwardRef<SubstitutionModalRef, {}>((_, ref) => {
  const [isVisible, setIsVisible] = useState(false);
  const [modalProps, setModalProps] = useState<SubstitutionModalProps | null>(null);
  const [selectedOutgoing, setSelectedOutgoing] = useState<Player | null>(null);
  const [selectedIncoming, setSelectedIncoming] = useState<Player | null>(null);
  const [substitutionReason, setSubstitutionReason] = useState<string>('');

  const styles = useStylesheet(substitutionModalStyles);
  const color = useColor();
  const { isPortrait, isTablet } = useDimensions();
  const navigation = useNavigation<StackNavigationProp<ScreenParamList>>();

  // --- Imperative API ---
  useImperativeHandle(ref, () => ({
    open: (props: SubstitutionModalProps) => {
      setModalProps(props);
      if (props.mode === 'substitution' && props.substitutionData) {
        setSelectedOutgoing(null);
        setSelectedIncoming(null);
        setSubstitutionReason('');
      }
      setIsVisible(true);
    },
    close: () => setIsVisible(false),
  }));

  // --- Derived Data ---
  const playingPlayers = modalProps?.substitutionData?.players.filter(p => p.isPlaying) ?? [];
  const benchPlayers = modalProps?.substitutionData?.players.filter(p => !p.isPlaying) ?? [];
  const availableSubstitutions = Math.max(0,
    (modalProps?.substitutionData?.maxSubstitutions ?? 0) - (modalProps?.substitutionData?.usedSubstitutions ?? 0)
  );

  // --- Handlers ---
  const handleSelectOutgoing = (player: Player) => {
    setSelectedOutgoing(player);
  };

  const handleSelectIncoming = (player: Player) => {
    setSelectedIncoming(player);
  };

  const handleConfirmSubstitution = () => {
    if (selectedOutgoing && selectedIncoming) {
      console.log('Substitution:', {
        out: selectedOutgoing.id,
        in: selectedIncoming.id,
        reason: substitutionReason,
        timestamp: new Date().toISOString(),
      });
      setIsVisible(false);
    }
  };

  const handleCancel = () => {
    setIsVisible(false);
  };

  // --- Renderers ---
  const renderPlayerCard = (player: Player, isSelected: boolean, onPress: () => void) => (
    <WWPressable
      key={player.id}
      style={[
        styles.playerCard,
        isSelected && styles.playerCardSelected,
      ] as StyleProp<ViewStyle>}
      onPress={onPress}
    >
      <WWView style={styles.playerInfo}>
        <WWView style={styles.jerseyContainer}>
          <WWText
            size={FontSize.Size.small_4x}
            color={color?.[ColorName.white]}
            family={FontFamily.OSWALD.MEDIUM}
          >
            {player.jerseyNumber}
          </WWText>
        </WWView>
        <WWView style={styles.playerDetails}>
          <WWText
            size={FontSize.Size.small_3x}
            color={color?.[ColorName.grey1]}
            family={FontFamily.INTER.MEDIUM}
          >
            {player.name}
          </WWText>
          <WWText
            size={FontSize.Size.small_2x}
            color={color?.[ColorName.grey2]}
            family={FontFamily.INTER.REGULAR}
          >
            {player.position}
          </WWText>
        </WWView>
      </WWView>
      <WWView style={styles.playerStats}>
        <WWText
          size={FontSize.Size.small_1x}
          color={color?.[ColorName.grey2]}
          family={FontFamily.INTER.REGULAR}
        >
          {player.stats.minutesPlayed} min
        </WWText>
      </WWView>
    </WWPressable>
  );

  const renderSubstitutionContent = () => (
    <WWScrollView style={{ flex: 1 }}>
      {/* Outgoing Player Section */}
      <WWView style={styles.sectionContainer}>
        <WWText
          size={FontSize.Size.small_4x}
          color={color?.[ColorName.primaryIndigo100]}
          family={FontFamily.OSWALD.MEDIUM}
        >
          Player Going Out
        </WWText>
        <WWBlankSpace height={hp(1)} />
        <WWFlatList
          data={playingPlayers}
          renderItem={({ item }: { item: Player }) =>
            renderPlayerCard(item, selectedOutgoing?.id === item.id, () => handleSelectOutgoing(item))
          }
          keyExtractor={(item) => `out-${item.id}`}
          horizontal={false}
          scrollEnabled={false}
        />
      </WWView>

      <WWBlankSpace height={hp(2)} />

      {/* Incoming Player Section */}
      <WWView style={styles.sectionContainer}>
        <WWText
          size={FontSize.Size.small_4x}
          color={color?.[ColorName.primaryIndigo100]}
          family={FontFamily.OSWALD.MEDIUM}
        >
          Player Coming In
        </WWText>
        <WWBlankSpace height={hp(1)} />
        <WWFlatList
          data={benchPlayers}
          renderItem={({ item }: { item: Player }) =>
            renderPlayerCard(item, selectedIncoming?.id === item.id, () => handleSelectIncoming(item))
          }
          keyExtractor={(item) => `in-${item.id}`}
          horizontal={false}
          scrollEnabled={false}
        />
      </WWView>

      <WWBlankSpace height={hp(2)} />

      {/* Substitution Reason */}
      <WWView style={styles.sectionContainer}>
        <WWText
          size={FontSize.Size.small_3x}
          color={color?.[ColorName.grey1]}
          family={FontFamily.INTER.MEDIUM}
        >
          Reason (Optional)
        </WWText>
        <WWBlankSpace height={hp(1)} />
        <WWPressable style={styles.reasonInput}>
          <WWText
            size={FontSize.Size.small_2x}
            color={substitutionReason ? color?.[ColorName.grey1] : color?.[ColorName.grey3]}
            family={FontFamily.INTER.REGULAR}
          >
            {substitutionReason || 'Select reason...'}
          </WWText>
        </WWPressable>
      </WWView>
    </WWScrollView>
  );

  const renderCardContent = () => {
    if (!modalProps?.card) return null;
    const { card } = modalProps;

    return (
      <WWView style={styles.cardContainer}>
        {card.title && (
          <WWText
            size={FontSize.Size.small_5x}
            color={color?.[ColorName.primaryIndigo100]}
            family={FontFamily.OSWALD.MEDIUM}
            style={styles.cardTitle}
          >
            {card.title}
          </WWText>
        )}
        {card.subtitle && (
          <WWText
            size={FontSize.Size.small_3x}
            color={color?.[ColorName.grey1]}
            family={FontFamily.INTER.REGULAR}
            style={styles.cardSubtitle}
          >
            {card.subtitle}
          </WWText>
        )}
        {card.bulletPoints && card.bulletPoints.length > 0 && (
          <WWView style={styles.bulletContainer}>
            {card.bulletPoints.map((point, index) => (
              <WWText
                key={index}
                size={FontSize.Size.small_2x}
                color={color?.[ColorName.grey1]}
                family={FontFamily.INTER.REGULAR}
                style={styles.bulletPoint}
              >
                • {point}
              </WWText>
            ))}
          </WWView>
        )}
        {card.summary && (
          <WWText
            size={FontSize.Size.small_2x}
            color={ColorName.primaryIndigo70}
            family={FontFamily.INTER.MEDIUM}
            style={styles.cardSummary}
          >
            {card.summary}
          </WWText>
        )}
      </WWView>
    );
  };

  const renderActions = () => {
    if (modalProps?.mode === 'card' && modalProps?.actions) {
      return (
        <WWView style={styles.actionContainer}>
          {modalProps.actions.map((action, index) => (
            <WWButton
              key={`${action.label}-${index}`}
              label={action.label}
              labelStyle={{
                fontFamily: action.type === 'secondary' ? FontFamily.INTER.MEDIUM : FontFamily.OSWALD.MEDIUM,
                fontSize: FontSize.Size.small_3x,
              }}
              type={action.type === 'danger' ? 'danger' : action.type === 'secondary' ? 'outlined' : 'filled'}
              size="medium"
              style={index === 0 ? styles.cancelButton : styles.confirmButton}
              onPress={action.onPress}
              disabled={action.disabled}
            />
          ))}
        </WWView>
      );
    }

    // Default substitution actions
    return (
      <WWView style={styles.actionContainer}>
        <WWButton
          label="CANCEL"
          labelStyle={{
            fontFamily: FontFamily.INTER.MEDIUM,
            fontSize: FontSize.Size.small_3x,
          }}
          type="outlined"
          size="medium"
          style={styles.cancelButton}
          onPress={handleCancel}
        />
        <WWView style={{ width: wp(2) }} />
        <WWButton
          label="CONFIRM SUBSTITUTION"
          labelStyle={{
            fontFamily: FontFamily.OSWALD.MEDIUM,
            fontSize: FontSize.Size.small_3x,
            fontWeight: "500"
          }}
          type="filled"
          size="medium"
          style={styles.confirmButton}
          rightIcon={<IconComponent.ThreeArrowIcon />}
          onPress={handleConfirmSubstitution}
          disabled={!selectedOutgoing || !selectedIncoming || availableSubstitutions === 0}
        />
      </WWView>
    );
  };

  const getModalHeight = (): ViewStyle => {
    return isTablet
      ? { minHeight: '60%' }
      : { minHeight: '75%' };
  };

  const getHeaderTitle = () => {
    if (modalProps?.mode ==='card') {
      return 'Substitutions & line-up changes';
    }
    return 'SUBSTITUTION';
  };

  const getHeaderSubtitle = () => {
    if (modalProps?.mode === 'card') {
      return '';
    }
    return `${availableSubstitutions} remaining`;
  };

  return (
    <WWModal
      isVisible={isVisible}
      onRequestClose={handleCancel}
      additionalStyles={[styles.modalStyles, getModalHeight()]}
    >
      <WWAnimatedView style={styles.container}>
        <WWView flex={1}>
          {/* Header with gradient */}
          <WWLinearGradient
            colors={[
              color?.[ColorName.primaryIndigo100],
              color?.[ColorName.primaryIndigo70],
              color?.[ColorName.primaryIndigo30]
            ]}
            style={styles.headerContainer}
          >
            <WWView style={styles.headerContent}>
              <WWText
                size={FontSize.Size.small_5x}
                color={color?.[ColorName.white]}
                family={FontFamily.OSWALD.MEDIUM}
              >
                {getHeaderTitle()}
              </WWText>
              {getHeaderSubtitle() && (
                <WWText
                  size={FontSize.Size.small_2x}
                  color={color?.[ColorName.white]}
                  family={FontFamily.INTER.REGULAR}
                >
                  {getHeaderSubtitle()}
                </WWText>
              )}
            </WWView>
            <WWView style={{ position: 'absolute', top: 8, right: 12 }}>
              <WWPressable style={styles.closeIconContainer} onPress={handleCancel}>
                <IconComponent.CrossIcon width={20} height={20} stroke={color?.[ColorName.white]} />
              </WWPressable>
            </WWView>
          </WWLinearGradient>

          {/* Main Content */}
          <WWView flex={1} style={styles.contentContainer}>
            {modalProps?.mode === 'card' ? renderCardContent() : renderSubstitutionContent()}
            {renderActions()}
          </WWView>
        </WWView>
      </WWAnimatedView>
    </WWModal>
  );
});

export default SubstitutionModal;
