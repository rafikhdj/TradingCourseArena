import React from 'react';
import { TouchableOpacity, StyleSheet, ViewStyle, View } from 'react-native';
import { Typography } from './Typography';
import { colors } from '../theme/colors';
import { Topic } from '../types';
import { topicLabels, topicColors } from '../utils/topic';

interface TopicButtonProps {
  topic: Topic;
  onPress: () => void;
  style?: ViewStyle;
  doneToday?: boolean;
}

export const TopicButton: React.FC<TopicButtonProps> = ({ topic, onPress, style, doneToday }) => {
  const topicColor = topicColors[topic];

  return (
    <TouchableOpacity
      style={[
        styles.button,
        { borderColor: doneToday ? colors.correct : topicColor },
        doneToday && styles.buttonDone,
        style,
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Typography variant="h3" color={doneToday ? colors.correct : topicColor}>
        {topicLabels[topic]}
      </Typography>

      {doneToday && (
        <View style={styles.badge}>
          <Typography variant="captionBold" color={colors.background}>
            ✓ Done today
          </Typography>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    paddingVertical: 20,
    paddingHorizontal: 24,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 80,
    gap: 6,
  },
  buttonDone: {
    backgroundColor: colors.correct + '10',
  },
  badge: {
    backgroundColor: colors.correct,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
});
