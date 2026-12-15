/**
 * VedicLocationPickerModal Component
 * Interactive Free OpenSource Location Picker using OpenStreetMap (Nominatim & CartoDB)
 * Supports live city search, instant popular city presets, coordinates, and timezone detection.
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { fontFamily } from '../../theme/typography';
import { vw, vh, rem, pct } from '../../theme/responsive';
import colors from '../../theme/colors';
import utilityApi from '../../api/managers/utilityApi';
import { useTranslation } from '../../i18n';
import {
  IconSearch,
  IconLocation,
  IconCloseCircle,
  IconGlobe,
} from './VedicIcons';
import {
  POPUP_COLORS,
  VedicOrnamentalDivider,
  VedicPopupFrame,
} from './VedicPopupFrame';

const POPULAR_CITIES = [
  { name: 'Mumbai, Maharashtra, India', short: 'Mumbai', lat: 19.0760, lon: 72.8777, tz: 'Asia/Kolkata (GMT +5:30)' },
  { name: 'New Delhi, Delhi, India', short: 'New Delhi', lat: 28.6139, lon: 77.2090, tz: 'Asia/Kolkata (GMT +5:30)' },
  { name: 'Bengaluru, Karnataka, India', short: 'Bengaluru', lat: 12.9716, lon: 77.5946, tz: 'Asia/Kolkata (GMT +5:30)' },
  { name: 'Pune, Maharashtra, India', short: 'Pune', lat: 18.5204, lon: 73.8567, tz: 'Asia/Kolkata (GMT +5:30)' },
  { name: 'Varanasi, Uttar Pradesh, India', short: 'Varanasi', lat: 25.3176, lon: 82.9739, tz: 'Asia/Kolkata (GMT +5:30)' },
  { name: 'Kolkata, West Bengal, India', short: 'Kolkata', lat: 22.5726, lon: 88.3639, tz: 'Asia/Kolkata (GMT +5:30)' },
  { name: 'Chennai, Tamil Nadu, India', short: 'Chennai', lat: 13.0827, lon: 80.2707, tz: 'Asia/Kolkata (GMT +5:30)' },
  { name: 'Hyderabad, Telangana, India', short: 'Hyderabad', lat: 17.3850, lon: 78.4867, tz: 'Asia/Kolkata (GMT +5:30)' },
  { name: 'Ahmedabad, Gujarat, India', short: 'Ahmedabad', lat: 23.0225, lon: 72.5714, tz: 'Asia/Kolkata (GMT +5:30)' },
  { name: 'Jaipur, Rajasthan, India', short: 'Jaipur', lat: 26.9124, lon: 75.7873, tz: 'Asia/Kolkata (GMT +5:30)' },
  { name: 'London, United Kingdom', short: 'London', lat: 51.5074, lon: -0.1278, tz: 'Europe/London (GMT +0:00)' },
  { name: 'New York, NY, United States', short: 'New York', lat: 40.7128, lon: -74.0060, tz: 'America/New_York (GMT -5:00)' },
];

export const VedicLocationPickerModal = ({
  visible,
  currentLocation,
  onClose,
  onSelect,
}) => {
  const [query, setQuery] = useState('');
  const { t } = useTranslation();
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const debounceTimer = useRef(null);

  useEffect(() => {
    if (visible) {
      setQuery('');
      setResults([]);
    }
  }, [visible]);

  const handleQueryChange = (text) => {
    setQuery(text);
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    if (!text.trim() || text.trim().length < 2) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    debounceTimer.current = setTimeout(async () => {
      try {
        // Primary: Backend Flow 9 Location Autocomplete API
        const apiRes = await utilityApi.locationAutocomplete(text.trim());
        const locList = apiRes?.data?.locations || apiRes?.locations;
        if (Array.isArray(locList) && locList.length > 0) {
          const formatted = locList.map((item, idx) => ({
            id: String(item.id || idx),
            name: item.name || `${item.city}, ${item.state}, ${item.country}`,
            short: item.city || item.name?.split(',')[0] || text.trim(),
            lat: Number(item.latitude || item.lat),
            lon: Number(item.longitude || item.lon),
            tz: item.timeZone || 'Asia/Kolkata (GMT +5:30)',
          }));
          setResults(formatted);
          setIsSearching(false);
          return;
        }

        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          text.trim()
        )}&limit=6&addressdetails=1`;
        const response = await fetch(url, {
          headers: {
            'User-Agent': 'VidhilikhitAstro/1.0 (official@vidhilikhit.net)',
          },
        });
        const data = await response.json();
        if (Array.isArray(data)) {
          const formatted = data.map((item) => {
            const city =
              item.address?.city ||
              item.address?.town ||
              item.address?.village ||
              item.address?.state_district ||
              item.name;
            const state = item.address?.state || '';
            const country = item.address?.country || '';
            const displayName = [city, state, country].filter(Boolean).join(', ');
            const isIndia = (item.address?.country_code || '').toLowerCase() === 'in' || country.includes('India');

            return {
              id: item.place_id ? String(item.place_id) : Math.random().toString(),
              name: displayName || item.display_name,
              short: city || item.name,
              lat: parseFloat(item.lat),
              lon: parseFloat(item.lon),
              tz: isIndia ? 'Asia/Kolkata (GMT +5:30)' : 'Universal Time (UTC)',
            };
          });
          setResults(formatted);
        }
      } catch (err) {
        console.warn('[VedicLocationPicker] OpenStreetMap search failed:', err.message);
      } finally {
        setIsSearching(false);
      }
    }, 400);
  };

  const handleSelectCity = (city) => {
    onSelect({
      name: city.name,
      placeName: city.name,
      short: city.short,
      shortName: city.short,
      lat: city.lat,
      lon: city.lon,
      latitude: city.lat,
      longitude: city.lon,
      timeZone: city.tz ? city.tz.split(' ')[0].trim() : 'Asia/Kolkata',
      timeZoneFull: city.tz || 'Asia/Kolkata (GMT +5:30)',
    });
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.modalOverlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <TouchableOpacity
          style={styles.backdropTouch}
          activeOpacity={1}
          onPress={onClose}
        />
        <VedicPopupFrame style={styles.sheetContainer} contentStyle={styles.sheetContent}>
          {/* Header */}
          <View style={styles.sheetHeader}>
            <View style={styles.sheetHeaderLeft}>
              <IconLocation size={20} color={POPUP_COLORS.titleText} />
              <Text style={styles.sheetTitle}>{t('common.selectLocation')}</Text>
            </View>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={onClose}
              activeOpacity={0.7}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <IconCloseCircle size={22} color={POPUP_COLORS.titleText} />
            </TouchableOpacity>
          </View>
          <VedicOrnamentalDivider />

          {/* Search Input Box */}
          <View style={styles.searchBoxContainer}>
            <View style={styles.searchIconBox}>
              <IconSearch size={18} color={colors.mutedText} />
            </View>
            <TextInput
              style={styles.searchInput}
              placeholder={t('common.searchCityPlaceholder')}
              placeholderTextColor={colors.mutedText}
              value={query}
              onChangeText={handleQueryChange}
              autoFocus
            />
            {isSearching && (
              <ActivityIndicator size="small" color={colors.darkTeal} style={{ marginRight: 8 }} />
            )}
            {query.length > 0 && !isSearching && (
              <TouchableOpacity
                onPress={() => {
                  setQuery('');
                  setResults([]);
                }}
              >
                <IconCloseCircle size={18} color={colors.mutedText} />
              </TouchableOpacity>
            )}
          </View>

          {/* Popular Cities Chips */}
          <View style={styles.chipsSection}>
            <Text style={styles.chipsLabel}>{t('common.popularLocations')}</Text>
            <View style={styles.chipsRow}>
              {POPULAR_CITIES.slice(0, 8).map((city) => (
                <TouchableOpacity
                  key={city.name}
                  style={styles.cityChip}
                  onPress={() => handleSelectCity(city)}
                  activeOpacity={0.75}
                >
                  <Text style={styles.cityChipText}>{city.short}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Results List */}
          <View style={styles.resultsContainer}>
            {results.length > 0 ? (
              <FlatList
                data={results}
                keyExtractor={(item) => item.id}
                keyboardShouldPersistTaps="handled"
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.resultItem}
                    onPress={() => handleSelectCity(item)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.resultIconBox}>
                      <IconLocation size={18} color={colors.darkTeal} />
                    </View>
                    <View style={styles.resultTextBox}>
                      <Text style={styles.resultTitle}>{item.name}</Text>
                      <Text style={styles.resultSub}>{item.tz}</Text>
                    </View>
                  </TouchableOpacity>
                )}
              />
            ) : query.length >= 2 && !isSearching ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>
                  {t('common.noLocationsFound')}
                </Text>
              </View>
            ) : (
              <View style={styles.osmAttribution}>
                <IconGlobe size={16} color={colors.mutedText} />
                <Text style={styles.osmAttributionText}>
                  OpenStreetMap & CartoDB worldwide geocoding
                </Text>
              </View>
            )}
          </View>
        </VedicPopupFrame>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: POPUP_COLORS.backdrop,
    justifyContent: 'flex-end',
  },
  backdropTouch: {
    flex: 1,
  },
  sheetContainer: {
    borderTopLeftRadius: rem(16),
    borderTopRightRadius: rem(16),
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderBottomWidth: 0,
    maxHeight: '84%',
  },
  sheetContent: {
    paddingTop: vh(2.2),
    paddingHorizontal: vw(5),
    paddingBottom: vh(3.5),
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: vh(0.2),
  },
  sheetHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: vw(2),
  },
  sheetTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(19.5),
    fontWeight: '700',
    color: POPUP_COLORS.titleText,
  },
  closeBtn: {
    padding: 4,
  },
  searchBoxContainer: {
    width: '100%',
    height: rem(48),
    borderRadius: rem(12),
    backgroundColor: 'rgba(251, 232, 185, 0.85)',
    borderWidth: 1.2,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: vw(3),
    marginBottom: vh(1.6),
  },
  searchIconBox: {
    width: rem(26),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: vw(1.5),
  },
  searchInput: {
    flex: 1,
    fontFamily: fontFamily.regular,
    fontSize: rem(14.5),
    color: colors.primaryText,
    paddingVertical: 0,
  },
  chipsSection: {
    marginBottom: vh(1.5),
  },
  chipsLabel: {
    fontFamily: fontFamily.bold,
    fontSize: rem(12.5),
    fontWeight: '700',
    color: colors.secondaryText,
    marginBottom: vh(1),
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: vw(2),
  },
  cityChip: {
    paddingHorizontal: vw(3),
    paddingVertical: vh(0.8),
    borderRadius: rem(14),
    backgroundColor: 'rgba(247, 220, 165, 0.75)',
    borderWidth: 1,
    borderColor: colors.antiqueGold,
  },
  cityChipText: {
    fontFamily: fontFamily.bold,
    fontSize: rem(12),
    fontWeight: '600',
    color: colors.darkTeal,
  },
  resultsContainer: {
    minHeight: vh(16),
    maxHeight: vh(30),
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: vh(1.2),
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  resultIconBox: {
    width: rem(30),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: vw(2.5),
  },
  resultTextBox: {
    flex: 1,
  },
  resultTitle: {
    fontFamily: fontFamily.bold,
    fontSize: rem(14),
    color: colors.primaryText,
    fontWeight: '600',
  },
  resultSub: {
    fontFamily: fontFamily.regular,
    fontSize: rem(11.5),
    color: colors.mutedText,
    marginTop: 2,
  },
  emptyState: {
    paddingVertical: vh(2.5),
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: fontFamily.regular,
    fontSize: rem(13),
    color: colors.mutedText,
    textAlign: 'center',
    lineHeight: rem(18),
  },
  osmAttribution: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: vw(1.5),
    paddingVertical: vh(2.5),
  },
  osmAttributionText: {
    fontFamily: fontFamily.regular,
    fontSize: rem(11.5),
    color: colors.mutedText,
  },
});

export default VedicLocationPickerModal;
