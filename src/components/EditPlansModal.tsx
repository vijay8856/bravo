import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { PlanConfig, PlanType } from '../types/gym';

interface EditPlansModalProps {
  visible: boolean;
  catalog: Record<PlanType, PlanConfig>;
  onSave: (updated: Record<PlanType, PlanConfig>) => void;
  onClose: () => void;
}


export function EditPlansModal ({visible,catalog,onClose,onSave}:EditPlansModalProps){
    const [draft ,setDraft]=useState<Record<PlanType, PlanConfig>>(catalog);
      useEffect(() => {
    setDraft(catalog);
  }, [catalog, visible]);
  const updateField = (plan: PlanType, field: 'monthlyRate' | 'steamPasses' | 'saunaPasses', val: string) => {
    const num = Number(val) || 0;
    setDraft((prev) => ({
      ...prev,
      [plan]: { ...prev[plan], [field]: num },
    }));
  };
  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <Text style={styles.title}>Edit Plans & Passes</Text>
          <ScrollView>
            {(['monthly', 'quarterly', 'yearly'] as PlanType[]).map((key) => (
              <View key={key} style={styles.block}>
                <Text style={styles.header}>
                  {draft[key].label} ({draft[key].durationMonths} mo)
                </Text>
                <View style={styles.row}>
                  <View style={styles.col}>
                    <Text style={styles.lbl}>₹ / Month</Text>
                    <TextInput
                      keyboardType="numeric"
                      value={String(draft[key].monthlyRate)}
                      onChangeText={(t) => updateField(key, 'monthlyRate', t)}
                      style={styles.input}
                    />
                  </View>
                  <View style={styles.col}>
                    <Text style={styles.lbl}>Steam Passes</Text>
                    <TextInput
                      keyboardType="numeric"
                      value={String(draft[key].steamPasses)}
                      onChangeText={(t) => updateField(key, 'steamPasses', t)}
                      style={styles.input}
                    />
                  </View>
                  <View style={styles.col}>
                    <Text style={styles.lbl}>Sauna Passes</Text>
                    <TextInput
                      keyboardType="numeric"
                      value={String(draft[key].saunaPasses)}
                      onChangeText={(t) => updateField(key, 'saunaPasses', t)}
                      style={styles.input}
                    />
                  </View>
                </View>
              </View>
            ))}
          </ScrollView>

          <View style={styles.footer}>
            <Pressable style={styles.cancelBtn} onPress={onClose}>
              <Text>Cancel</Text>
            </Pressable>
            <Pressable
              style={styles.saveBtn}
              onPress={() => {
                onSave(draft);
                onClose();
              }}
            >
              <Text style={{ color: '#fff', fontWeight: '700' }}>Save Changes</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 16 },
  sheet: { backgroundColor: '#fff', borderRadius: 12, padding: 16, maxHeight: '80%' },
  title: { fontSize: 18, fontWeight: '800', marginBottom: 12, color: '#1e3a8a' },
  block: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 8, padding: 10, marginBottom: 10 },
  header: { fontWeight: '700', marginBottom: 6, color: '#111827' },
  row: { flexDirection: 'row', gap: 8 },
  col: { flex: 1 },
  lbl: { fontSize: 11, color: '#555', marginBottom: 2 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: 6 },
  footer: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 10 },
  cancelBtn: { padding: 10 },
  saveBtn: { backgroundColor: '#1e3a8a', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8 },
});