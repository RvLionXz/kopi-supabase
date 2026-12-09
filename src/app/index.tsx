import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { supabase, type Kopi } from '@/lib/supabase';

const EMPTY_FORM = { nama: '', asal_daerah: '', harga: '' };

export default function HomeScreen() {
  const [items, setItems] = useState<Kopi[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setError(null);
    const { data, error: fetchError } = await supabase
      .from('kopi')
      .select('*')
      .order('created_at', { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setItems((data ?? []) as Kopi[]);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      await load();
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [load]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  function resetForm() {
    setForm(EMPTY_FORM);
    setEditingId(null);
  }

  async function handleSubmit() {
    const nama = form.nama.trim();
    const asalDaerah = form.asal_daerah.trim();
    const harga = Number(form.harga.replace(/[^\d]/g, ''));

    if (!nama || !asalDaerah) {
      setError('Nama kopi dan asal daerah wajib diisi.');
      return;
    }
    if (!Number.isFinite(harga) || harga <= 0) {
      setError('Harga harus berupa angka lebih dari 0.');
      return;
    }

    setSaving(true);
    setError(null);

    const payload = { nama, asal_daerah: asalDaerah, harga };
    const { error: saveError } =
      editingId === null
        ? await supabase.from('kopi').insert(payload)
        : await supabase.from('kopi').update(payload).eq('id', editingId);

    setSaving(false);
    if (saveError) {
      setError(saveError.message);
      return;
    }

    resetForm();
    await load();
  }

  async function remove(item: Kopi) {
    setError(null);
    const { error: deleteError } = await supabase.from('kopi').delete().eq('id', item.id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    if (editingId === item.id) resetForm();
    await load();
  }

  function confirmDelete(item: Kopi) {
    const message = `Hapus "${item.nama}" dari daftar?`;

    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm(message)) {
        void remove(item);
      }
      return;
    }

    Alert.alert('Hapus data', message, [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: () => void remove(item) },
    ]);
  }

  function startEdit(item: Kopi) {
    setEditingId(item.id);
    setForm({ nama: item.nama, asal_daerah: item.asal_daerah, harga: String(item.harga) });
    setError(null);
  }

  const rupiah = (nilai: number) => 'Rp' + nilai.toLocaleString('id-ID');

  const header = (
    <View>
      <Text style={styles.eyebrow}>Praktikum Pemrograman Web dan Mobile</Text>
      <Text style={styles.title}>Katalog Kopi Aceh</Text>
      <Text style={styles.subtitle}>
        Data tersimpan langsung di Supabase. Tambah, ubah, dan hapus kopi dari satu layar.
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{editingId === null ? 'Tambah Kopi' : 'Ubah Kopi'}</Text>

        <Text style={styles.label}>Nama Kopi</Text>
        <TextInput
          testID="input-nama"
          style={styles.input}
          value={form.nama}
          onChangeText={(nama) => setForm((prev) => ({ ...prev, nama }))}
          placeholder="Contoh: Kopi Gayo Arabica"
          placeholderTextColor="#9A8C7D"
          autoCapitalize="words"
        />

        <Text style={styles.label}>Asal Daerah</Text>
        <TextInput
          testID="input-asal"
          style={styles.input}
          value={form.asal_daerah}
          onChangeText={(asal_daerah) => setForm((prev) => ({ ...prev, asal_daerah }))}
          placeholder="Contoh: Aceh Tengah"
          placeholderTextColor="#9A8C7D"
          autoCapitalize="words"
        />

        <Text style={styles.label}>Harga (Rupiah)</Text>
        <TextInput
          testID="input-harga"
          style={styles.input}
          value={form.harga}
          onChangeText={(harga) => setForm((prev) => ({ ...prev, harga }))}
          placeholder="Contoh: 25000"
          placeholderTextColor="#9A8C7D"
          keyboardType="number-pad"
          inputMode="numeric"
        />

        {error ? (
          <Text testID="error-text" style={styles.error}>
            {error}
          </Text>
        ) : null}

        <View style={styles.formActions}>
          <Pressable
            testID="btn-simpan"
            onPress={handleSubmit}
            disabled={saving}
            style={({ pressed }) => [styles.button, styles.primary, pressed && styles.pressed]}>
            {saving ? (
              <ActivityIndicator color="#FFF8EE" />
            ) : (
              <Text style={styles.primaryText}>{editingId === null ? 'Simpan' : 'Perbarui'}</Text>
            )}
          </Pressable>

          {editingId !== null ? (
            <Pressable
              testID="btn-batal"
              onPress={resetForm}
              style={({ pressed }) => [styles.button, styles.ghost, pressed && styles.pressed]}>
              <Text style={styles.ghostText}>Batal</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      <Text style={styles.listTitle}>Daftar Kopi ({items.length})</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#6F4E37" />
          <Text style={styles.loadingText}>Memuat data dari Supabase...</Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
          ListHeaderComponent={header}
          ListEmptyComponent={
            <Text style={styles.empty}>Belum ada data kopi. Tambahkan lewat formulir di atas.</Text>
          }
          renderItem={({ item }) => (
            <View style={styles.itemCard}>
              <View style={styles.itemInfo}>
                <Text testID={`item-nama-${item.id}`} style={styles.itemName}>
                  {item.nama}
                </Text>
                <Text style={styles.itemMeta}>{item.asal_daerah}</Text>
                <Text style={styles.itemPrice}>{rupiah(item.harga)}</Text>
              </View>
              <View style={styles.itemActions}>
                <Pressable
                  testID={`btn-edit-${item.id}`}
                  onPress={() => startEdit(item)}
                  style={({ pressed }) => [styles.smallButton, pressed && styles.pressed]}>
                  <Text style={styles.smallButtonText}>Ubah</Text>
                </Pressable>
                <Pressable
                  testID={`btn-hapus-${item.id}`}
                  onPress={() => confirmDelete(item)}
                  style={({ pressed }) => [styles.smallButton, styles.danger, pressed && styles.pressed]}>
                  <Text style={styles.dangerText}>Hapus</Text>
                </Pressable>
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F6F1E7' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { color: '#6B5B4B' },
  listContent: { padding: 20, paddingBottom: 48, width: '100%', maxWidth: 720, alignSelf: 'center' },
  eyebrow: { color: '#9A6B3F', fontSize: 12, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase' },
  title: { color: '#2E1D12', fontSize: 30, fontWeight: '800', marginTop: 4 },
  subtitle: { color: '#6B5B4B', fontSize: 14, lineHeight: 21, marginTop: 6, marginBottom: 18 },
  card: {
    backgroundColor: '#FFFDF8',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EADFCB',
    padding: 18,
    gap: 4,
  },
  cardTitle: { color: '#2E1D12', fontSize: 18, fontWeight: '700', marginBottom: 6 },
  label: { color: '#5A4636', fontSize: 13, fontWeight: '600', marginTop: 10 },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCCDB6',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#2E1D12',
    marginTop: 6,
  },
  error: { color: '#B3261E', fontSize: 13, marginTop: 10 },
  formActions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  button: {
    minWidth: 110,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: '#6F4E37' },
  primaryText: { color: '#FFF8EE', fontWeight: '700', fontSize: 15 },
  ghost: { borderWidth: 1, borderColor: '#C9B79E', backgroundColor: 'transparent' },
  ghostText: { color: '#5A4636', fontWeight: '600', fontSize: 15 },
  pressed: { opacity: 0.75 },
  listTitle: { color: '#2E1D12', fontSize: 18, fontWeight: '700', marginTop: 26, marginBottom: 12 },
  empty: { color: '#7A6A58', textAlign: 'center', paddingVertical: 24 },
  itemCard: {
    backgroundColor: '#FFFDF8',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EADFCB',
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  itemInfo: { flexShrink: 1, gap: 2 },
  itemName: { color: '#2E1D12', fontSize: 16, fontWeight: '700' },
  itemMeta: { color: '#7A6A58', fontSize: 13 },
  itemPrice: { color: '#9A6B3F', fontSize: 14, fontWeight: '700', marginTop: 4 },
  itemActions: { flexDirection: 'row', gap: 8 },
  smallButton: {
    borderWidth: 1,
    borderColor: '#C9B79E',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  smallButtonText: { color: '#5A4636', fontSize: 13, fontWeight: '600' },
  danger: { borderColor: '#E3B4AE' },
  dangerText: { color: '#B3261E', fontSize: 13, fontWeight: '600' },
});
