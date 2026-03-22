import { useState, useEffect } from 'react';
import {
  Modal,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  SafeAreaView,
} from 'react-native';
import { Text, View } from './Themed';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useColorScheme } from './useColorScheme';
import Colors from '@/constants/Colors';
import { useTranslation } from 'react-i18next';

interface AccessiblePickerModalProps {
  visible: boolean;
  title: string;
  stations: string[];
  onSelect: (station: string) => void;
  onClose: () => void;
}

export default function AccessiblePickerModal({
  visible,
  title,
  stations,
  onSelect,
  onClose,
}: AccessiblePickerModalProps) {
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const tintColor = Colors[colorScheme ?? 'light'].tint;
  const textColor = Colors[colorScheme ?? 'light'].text;
  const bgColor = colorScheme === 'dark' ? '#1c1c1e' : '#fff';
  const borderColor = colorScheme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(128,128,128,0.15)';

  const [query, setQuery] = useState('');

  useEffect(() => {
    if (visible) setQuery('');
  }, [visible]);

  const filtered = query
    ? stations.filter((s) => s.toLowerCase().includes(query.toLowerCase()))
    : stations;
  const results = filtered.length > 0 ? filtered : stations;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
      accessibilityViewIsModal={true}
    >
      <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: bgColor, borderBottomColor: borderColor }]}>
          <Text style={styles.title}>{title}</Text>
          <TouchableOpacity
            onPress={onClose}
            style={styles.closeButton}
            accessibilityRole="button"
            accessibilityLabel={t('request_trip.dropdown.close')}
          >
            <FontAwesome name="times" size={22} color={textColor} accessible={false} />
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={[styles.searchRow, { backgroundColor: bgColor, borderBottomColor: borderColor }]}>
          <FontAwesome name="search" size={16} color="#999" style={styles.searchIcon} accessible={false} importantForAccessibility="no" />
          <TextInput
            style={[styles.searchInput, { color: textColor }]}
            value={query}
            onChangeText={setQuery}
            placeholder={t('request_trip.dropdown.search')}
            placeholderTextColor="#999"
            accessibilityLabel={t('request_trip.dropdown.search')}
            clearButtonMode="while-editing"
            returnKeyType="search"
          />
        </View>

        {/* Station list */}
        <FlatList
          data={results}
          keyExtractor={(item) => item}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.item, { borderBottomColor: borderColor }]}
              onPress={() => {
                onSelect(item);
                onClose();
              }}
              accessibilityRole="button"
              accessibilityLabel={item}
            >
              <FontAwesome name="train" size={14} color={tintColor} style={styles.itemIcon} accessible={false} importantForAccessibility="no" />
              <Text style={styles.itemText}>{item}</Text>
            </TouchableOpacity>
          )}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.listContent}
        />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    flex: 1,
  },
  closeButton: {
    padding: 8,
    marginLeft: 8,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 6,
  },
  listContent: {
    paddingBottom: 20,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
  },
  itemIcon: {
    marginRight: 14,
    width: 18,
    textAlign: 'center',
  },
  itemText: {
    fontSize: 17,
  },
});
