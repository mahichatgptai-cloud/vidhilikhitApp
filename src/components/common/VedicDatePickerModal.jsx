/**
 * VedicDatePickerModal Component
 * Elegant calendar modal with Vedic theme (parchment, celestial gold, deep teal)
 * Allows selecting Day, Month, and Year (1930 - current) with intuitive controls
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { fontFamily } from '../../theme/typography';
import { formatBirthDate } from '../../utils/birthDetailsHelper';
import { vw, vh, rem } from '../../theme/responsive';
import colors from '../../theme/colors';
import { useTranslation } from '../../i18n';
import { getDaysInMonth, buildCalendarWeeks } from '../../utils/calendarUtils';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const WEEK_DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export { getDaysInMonth, buildCalendarWeeks };

export const VedicDatePickerModal = ({
  visible,
  currentDate,
  initialDate,
  onClose,
  onSelect,
}) => {
  const { t } = useTranslation();
  const translatedMonths = t('months');
  const localizedMonths =
    Array.isArray(translatedMonths) && translatedMonths.length === 12
      ? translatedMonths
      : MONTH_NAMES;
  const translatedWeekdays = t('weekdaysShort');
  const localizedWeekDays =
    Array.isArray(translatedWeekdays) && translatedWeekdays.length === 7
      ? translatedWeekdays
      : WEEK_DAYS;

  const rawDate = currentDate || initialDate;
  const initialDateObj = useMemo(() => {
    try {
      const iso = formatBirthDate(rawDate || '1995-03-15');
      const parts = iso.split('-');
      if (parts.length === 3) {
        return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
      }
    } catch (_) { }
    return new Date(1995, 2, 15);
  }, [rawDate]);

  const [selectedYear, setSelectedYear] = useState(initialDateObj.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(initialDateObj.getMonth());
  const [selectedDay, setSelectedDay] = useState(initialDateObj.getDate());
  const [mode, setMode] = useState('calendar'); // 'calendar' | 'year' | 'month'

  useEffect(() => {
    if (visible) {
      setSelectedYear(initialDateObj.getFullYear());
      setSelectedMonth(initialDateObj.getMonth());
      setSelectedDay(initialDateObj.getDate());
      setMode('calendar');
    }
  }, [visible, initialDateObj]);

  // Clamp selectedDay whenever selectedMonth or selectedYear changes
  const maxDayInMonth = getDaysInMonth(selectedYear, selectedMonth);
  const clampedSelectedDay = Math.min(selectedDay, maxDayInMonth);
  const selectedWeekdayIndex = new Date(selectedYear, selectedMonth, clampedSelectedDay).getDay();

  useEffect(() => {
    if (selectedDay > maxDayInMonth) {
      setSelectedDay(maxDayInMonth);
    }
  }, [selectedDay, maxDayInMonth]);

  // Year list from 1930 to current year
  const currentYear = new Date().getFullYear();
  const yearList = useMemo(() => {
    const years = [];
    for (let y = currentYear; y >= 1930; y -= 1) {
      years.push(y);
    }
    return years;
  }, [currentYear]);

  // Explicitly group calendar into 7-column week rows so dates always match weekday headers
  const calendarWeeks = useMemo(
    () => buildCalendarWeeks(selectedYear, selectedMonth),
    [selectedYear, selectedMonth]
  );

  const handlePrevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear((prev) => prev - 1);
    } else {
      setSelectedMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear((prev) => prev + 1);
    } else {
      setSelectedMonth((prev) => prev + 1);
    }
  };

  const handleConfirm = () => {
    const yyyy = selectedYear;
    const mm = String(selectedMonth + 1).padStart(2, '0');
    const dd = String(clampedSelectedDay).padStart(2, '0');
    const isoDate = `${yyyy}-${mm}-${dd}`;
    const displayDate = `${clampedSelectedDay} ${MONTH_NAMES[selectedMonth]} ${selectedYear}`;

    onSelect(displayDate, isoDate);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.dialogCard}>
          {/* Header Banner */}
          <View style={styles.header}>
            <Text style={styles.headerSubtitle}>{t('common.selectDate')}</Text>
            <Text style={styles.headerTitle}>
              {localizedWeekDays[selectedWeekdayIndex]}, {clampedSelectedDay} {localizedMonths[selectedMonth]} {selectedYear}
            </Text>
          </View>

            {/* Month & Year Navigation Bar */}
            <View style={styles.navigationRow}>
              <TouchableOpacity
                style={styles.navArrowBtn}
                onPress={handlePrevMonth}
                activeOpacity={0.7}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.navArrowText}>‹</Text>
              </TouchableOpacity>

              <View style={styles.selectorButtonsRow}>
                {/* Month Toggle Button */}
                <TouchableOpacity
                  style={[styles.selectorPill, mode === 'month' && styles.selectorPillActive]}
                  onPress={() => setMode((prev) => (prev === 'month' ? 'calendar' : 'month'))}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.selectorPillText, mode === 'month' && styles.selectorPillTextActive]}>
                    {localizedMonths[selectedMonth]} ▾
                  </Text>
                </TouchableOpacity>

                {/* Year Toggle Button */}
                <TouchableOpacity
                  style={[styles.selectorPill, mode === 'year' && styles.selectorPillActive]}
                  onPress={() => setMode((prev) => (prev === 'year' ? 'calendar' : 'year'))}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.selectorPillText, mode === 'year' && styles.selectorPillTextActive]}>
                    {selectedYear} ▾
                  </Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.navArrowBtn}
                onPress={handleNextMonth}
                activeOpacity={0.7}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.navArrowText}>›</Text>
              </TouchableOpacity>
            </View>

            {/* Body Content based on mode */}
            {mode === 'year' ? (
              /* Year Grid Selector */
              <ScrollView style={styles.gridScroll} contentContainerStyle={styles.yearGrid}>
                {yearList.map((year) => {
                  const isSelected = year === selectedYear;
                  return (
                    <TouchableOpacity
                      key={year}
                      style={[styles.yearItem, isSelected && styles.yearItemActive]}
                      onPress={() => {
                        setSelectedYear(year);
                        setMode('calendar');
                      }}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.yearItemText, isSelected && styles.yearItemTextActive]}>
                        {year}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            ) : mode === 'month' ? (
              /* Month Grid Selector */
              <View style={styles.monthGrid}>
                {localizedMonths.map((monthName, idx) => {
                  const isSelected = idx === selectedMonth;
                  return (
                    <TouchableOpacity
                      key={MONTH_NAMES[idx]}
                      style={[styles.monthItem, isSelected && styles.monthItemActive]}
                      onPress={() => {
                        setSelectedMonth(idx);
                        setMode('calendar');
                      }}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.monthItemText, isSelected && styles.monthItemTextActive]}>
                        {monthName.slice(0, 3)}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ) : (
              /* Standard 7-Column Calendar Grid */
              <View style={styles.calendarContainer}>
                {/* Day of Week Headers */}
                <View style={styles.weekDaysRow}>
                  {localizedWeekDays.map((wd, idx) => (
                    <View key={WEEK_DAYS[idx]} style={styles.dayColumn}>
                      <Text style={styles.weekDayText}>{wd}</Text>
                    </View>
                  ))}
                </View>

                {/* Week Rows (exactly 7 columns per row) */}
                <View style={styles.daysGrid}>
                  {calendarWeeks.map((week, weekIdx) => (
                    <View key={`week-${weekIdx}`} style={styles.weekRow}>
                      {week.map((day, colIdx) => {
                        if (day === null) {
                          return <View key={`empty-${weekIdx}-${colIdx}`} style={styles.dayColumn} />;
                        }

                        const isSelected = day === clampedSelectedDay;
                        return (
                          <View key={`day-${day}`} style={styles.dayColumn}>
                            <TouchableOpacity
                              style={[styles.dayCell, isSelected && styles.dayCellSelected]}
                              onPress={() => setSelectedDay(day)}
                              activeOpacity={0.75}
                            >
                              <Text style={[styles.dayText, isSelected && styles.dayTextSelected]}>
                                {day}
                              </Text>
                            </TouchableOpacity>
                          </View>
                        );
                      })}
                    </View>
                  ))}
                </View>
              </View>
            )}

          {/* Action Buttons */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onClose}
              activeOpacity={0.7}
            >
              <Text style={styles.cancelButtonText}>{t('common.cancel')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.confirmButton}
              onPress={handleConfirm}
              activeOpacity={0.85}
            >
              <Text style={styles.confirmButtonText}>{t('common.setDate')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.modalBackdrop,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: vw(5),
  },
  dialogCard: {
    width: vw(90),
    maxWidth: rem(380),
    backgroundColor: colors.lightParchment,
    borderRadius: rem(20),
    borderWidth: 1.5,
    borderColor: colors.antiqueGold,
    overflow: 'hidden',
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 14,
    elevation: 10,
  },
  header: {
    backgroundColor: colors.darkTeal,
    paddingVertical: vh(1.6),
    paddingHorizontal: vw(4.5),
    borderBottomWidth: 1.5,
    borderBottomColor: colors.antiqueGold,
  },
  headerSubtitle: {
    fontFamily: fontFamily.regular,
    fontSize: rem(12),
    color: colors.antiqueGold,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  headerTitle: {
    fontFamily: fontFamily.bold,
    fontSize: rem(20),
    color: colors.lightParchment,
    fontWeight: '700',
    marginTop: 2,
  },
  navigationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: vw(3.5),
    paddingVertical: vh(1.4),
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  navArrowBtn: {
    width: rem(34),
    height: rem(34),
    borderRadius: rem(17),
    backgroundColor: 'rgba(200, 138, 36, 0.18)',
    borderWidth: 1,
    borderColor: colors.antiqueGold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navArrowText: {
    fontFamily: fontFamily.bold,
    fontSize: rem(22),
    color: colors.primaryText,
    lineHeight: rem(26),
    textAlign: 'center',
  },
  selectorButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: vw(2),
  },
  selectorPill: {
    paddingHorizontal: vw(3),
    paddingVertical: vh(0.7),
    borderRadius: rem(14),
    backgroundColor: 'rgba(251, 232, 185, 0.9)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  selectorPillActive: {
    backgroundColor: colors.darkTeal,
    borderColor: colors.antiqueGold,
  },
  selectorPillText: {
    fontFamily: fontFamily.bold,
    fontSize: rem(13.5),
    fontWeight: '700',
    color: colors.primaryText,
  },
  selectorPillTextActive: {
    color: colors.lightParchment,
  },
  calendarContainer: {
    paddingHorizontal: vw(3.5),
    paddingVertical: vh(1.2),
  },
  weekDaysRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: vh(1),
  },
  daysGrid: {
    width: '100%',
  },
  weekRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dayColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekDayText: {
    textAlign: 'center',
    fontFamily: fontFamily.bold,
    fontSize: rem(12),
    color: colors.mutedText,
    fontWeight: '700',
  },
  dayCell: {
    width: rem(36),
    height: rem(36),
    borderRadius: rem(18),
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: vh(0.4),
  },
  dayCellSelected: {
    backgroundColor: colors.darkTeal,
    borderWidth: 1.5,
    borderColor: colors.antiqueGold,
    shadowColor: colors.darkTeal,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  dayText: {
    fontFamily: fontFamily.regular,
    fontSize: rem(14),
    color: colors.primaryText,
  },
  dayTextSelected: {
    fontFamily: fontFamily.bold,
    fontWeight: '700',
    color: colors.lightParchment,
  },
  gridScroll: {
    maxHeight: vh(30),
    paddingHorizontal: vw(2.5),
    paddingVertical: vh(1),
  },
  yearGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingBottom: vh(1.2),
  },
  yearItem: {
    width: '30%',
    paddingVertical: vh(1.2),
    borderRadius: rem(10),
    backgroundColor: 'rgba(251, 232, 185, 0.7)',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: vh(0.5),
  },
  yearItemActive: {
    backgroundColor: colors.darkTeal,
    borderColor: colors.antiqueGold,
  },
  yearItemText: {
    fontFamily: fontFamily.regular,
    fontSize: rem(14),
    color: colors.primaryText,
  },
  yearItemTextActive: {
    fontFamily: fontFamily.bold,
    fontWeight: '700',
    color: colors.lightParchment,
  },
  monthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: vw(3.5),
    paddingVertical: vh(1.6),
  },
  monthItem: {
    width: '30%',
    paddingVertical: vh(1.4),
    borderRadius: rem(10),
    backgroundColor: 'rgba(251, 232, 185, 0.7)',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: vh(0.7),
  },
  monthItemActive: {
    backgroundColor: colors.darkTeal,
    borderColor: colors.antiqueGold,
  },
  monthItemText: {
    fontFamily: fontFamily.regular,
    fontSize: rem(14),
    color: colors.primaryText,
  },
  monthItemTextActive: {
    fontFamily: fontFamily.bold,
    fontWeight: '700',
    color: colors.lightParchment,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: vw(2.5),
    paddingHorizontal: vw(4),
    paddingVertical: vh(1.6),
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: 'rgba(247, 220, 165, 0.5)',
  },
  cancelButton: {
    paddingHorizontal: vw(4),
    paddingVertical: vh(1),
    borderRadius: rem(18),
    borderWidth: 1,
    borderColor: colors.border,
  },
  cancelButtonText: {
    fontFamily: fontFamily.regular,
    fontSize: rem(13.5),
    color: colors.secondaryText,
  },
  confirmButton: {
    paddingHorizontal: vw(5.5),
    paddingVertical: vh(1),
    borderRadius: rem(18),
    backgroundColor: colors.darkTeal,
    borderWidth: 1,
    borderColor: colors.antiqueGold,
  },
  confirmButtonText: {
    fontFamily: fontFamily.bold,
    fontSize: rem(14),
    fontWeight: '700',
    color: colors.lightParchment,
  },
});

export default VedicDatePickerModal;
