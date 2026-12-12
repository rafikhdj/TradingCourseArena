import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { TrainingStackParamList } from '../../navigation/types';
import { Typography } from '../../components/Typography';
import { colors } from '../../theme/colors';
import { useTaskTemplates } from '../../hooks/useTaskTemplates';

type NavigationProp = NativeStackNavigationProp<TrainingStackParamList, 'TaskLibrary'>;

const PRESET_COLORS = [
  '#00D4FF', // primary blue
  '#7B61FF', // purple
  '#4ECDC4', // teal
  '#FF6B6B', // red
  '#FFA500', // orange
  '#A8E063', // green
  '#FFD700', // gold
  '#FF69B4', // pink
];

export const TaskLibraryScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const { templates, isLoading, addTemplate, deleteTemplate, updateTemplate, isAdding } =
    useTaskTemplates();

  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(PRESET_COLORS[0]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState('');

  const handleAdd = () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    addTemplate(trimmed, newColor);
    setNewName('');
  };

  const startEdit = (id: string, name: string, color: string) => {
    setEditingId(id);
    setEditName(name);
    setEditColor(color);
  };

  const handleSaveEdit = () => {
    if (!editingId || !editName.trim()) return;
    updateTemplate(editingId, editName.trim(), editColor);
    setEditingId(null);
  };

  const handleDelete = (id: string, name: string) => {
    Alert.alert(
      'Supprimer la tâche',
      `Supprimer "${name}" de la bibliothèque ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => deleteTemplate(id),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Typography variant="bodyBold" color={colors.primary}>← Back</Typography>
        </TouchableOpacity>
        <Typography variant="h2" color={colors.text}>📚 Bibliothèque de tâches</Typography>
        <Typography variant="caption" color={colors.textSecondary} style={styles.subtitle}>
          Créez vos tâches récurrentes pour les retrouver rapidement dans votre planning.
        </Typography>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Add new template ─────────────────────────────────────────── */}
        <View style={styles.addCard}>
          <Typography variant="bodyBold" color={colors.text} style={styles.addTitle}>
            Nouvelle tâche
          </Typography>

          <TextInput
            style={styles.nameInput}
            placeholder="Nom de la tâche (ex: Révision options, Zetamac...)"
            placeholderTextColor={colors.textTertiary}
            value={newName}
            onChangeText={setNewName}
            returnKeyType="done"
            onSubmitEditing={handleAdd}
          />

          {/* Color picker */}
          <View style={styles.colorRow}>
            {PRESET_COLORS.map((c) => (
              <TouchableOpacity
                key={c}
                style={[
                  styles.colorDot,
                  { backgroundColor: c },
                  newColor === c && styles.colorDotSelected,
                ]}
                onPress={() => setNewColor(c)}
                activeOpacity={0.8}
              />
            ))}
          </View>

          <TouchableOpacity
            style={[
              styles.addBtn,
              (!newName.trim() || isAdding) && styles.addBtnDisabled,
              { backgroundColor: newColor },
            ]}
            onPress={handleAdd}
            disabled={!newName.trim() || isAdding}
            activeOpacity={0.8}
          >
            {isAdding ? (
              <ActivityIndicator color={colors.background} size="small" />
            ) : (
              <Typography variant="bodyBold" color={colors.background}>
                + Ajouter
              </Typography>
            )}
          </TouchableOpacity>
        </View>

        {/* ── Template list ─────────────────────────────────────────────── */}
        <Typography variant="h3" color={colors.text} style={styles.listTitle}>
          Mes tâches ({templates.length})
        </Typography>

        {isLoading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 20 }} />
        ) : templates.length === 0 ? (
          <View style={styles.empty}>
            <Typography variant="body" color={colors.textSecondary} style={{ textAlign: 'center' }}>
              Aucune tâche dans la bibliothèque.{'\n'}Ajoutez-en une ci-dessus !
            </Typography>
          </View>
        ) : (
          <View style={styles.list}>
            {templates.map((t) =>
              editingId === t.id ? (
                /* Edit mode */
                <View key={t.id} style={styles.editCard}>
                  <TextInput
                    style={styles.nameInput}
                    value={editName}
                    onChangeText={setEditName}
                    autoFocus
                    returnKeyType="done"
                    onSubmitEditing={handleSaveEdit}
                  />
                  <View style={styles.colorRow}>
                    {PRESET_COLORS.map((c) => (
                      <TouchableOpacity
                        key={c}
                        style={[
                          styles.colorDot,
                          { backgroundColor: c },
                          editColor === c && styles.colorDotSelected,
                        ]}
                        onPress={() => setEditColor(c)}
                      />
                    ))}
                  </View>
                  <View style={styles.editActions}>
                    <TouchableOpacity
                      style={styles.cancelBtn}
                      onPress={() => setEditingId(null)}
                    >
                      <Typography variant="caption" color={colors.textSecondary}>
                        Annuler
                      </Typography>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.saveBtn, { backgroundColor: editColor }]}
                      onPress={handleSaveEdit}
                    >
                      <Typography variant="captionBold" color={colors.background}>
                        Sauvegarder
                      </Typography>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                /* Display mode */
                <View key={t.id} style={styles.templateRow}>
                  <View style={[styles.colorStrip, { backgroundColor: t.color }]} />
                  <Typography variant="body" color={colors.text} style={styles.templateName}>
                    {t.name}
                  </Typography>
                  <TouchableOpacity
                    onPress={() => startEdit(t.id, t.name, t.color)}
                    style={styles.iconBtn}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Typography variant="caption" color={colors.primary}>✏️</Typography>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleDelete(t.id, t.name)}
                    style={styles.iconBtn}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Typography variant="caption" color={colors.incorrect}>🗑</Typography>
                  </TouchableOpacity>
                </View>
              )
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    padding: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 6,
  },
  backButton: { marginBottom: 6 },
  subtitle: { lineHeight: 18 },
  content: { padding: 16, paddingBottom: 80, gap: 16 },

  // Add card
  addCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  addTitle: {},
  nameInput: {
    backgroundColor: colors.surfaceLight,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.text,
    fontSize: 15,
    borderWidth: 1,
    borderColor: colors.border,
  },
  colorRow: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  colorDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorDotSelected: {
    borderColor: colors.text,
    transform: [{ scale: 1.2 }],
  },
  addBtn: {
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  addBtnDisabled: { opacity: 0.4 },

  // List
  listTitle: { marginTop: 4, marginBottom: 4 },
  list: { gap: 8 },
  empty: {
    padding: 24,
    backgroundColor: colors.surface,
    borderRadius: 12,
    alignItems: 'center',
  },
  templateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    gap: 12,
    paddingRight: 12,
  },
  colorStrip: { width: 6, alignSelf: 'stretch' },
  templateName: { flex: 1, paddingVertical: 14 },
  iconBtn: { padding: 4 },

  // Edit mode
  editCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.primary + '60',
    padding: 14,
    gap: 10,
  },
  editActions: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'flex-end',
  },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.surfaceLight,
  },
  saveBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
});
