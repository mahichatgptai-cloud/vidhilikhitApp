import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import colors from '../../theme/colors';
import { fontFamily } from '../../theme/typography';
import { rem } from '../../theme/responsive';
import { useTranslation } from '../../i18n';

const labelForKey = (key) =>
  String(key)
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/^\w/, (letter) => letter.toUpperCase());

const NumerologyDataRows = ({ value, depth = 0, path = 'data' }) => {
  const { t, td } = useTranslation();
  if (value === null || value === undefined) {
    return null;
  }

  if (Array.isArray(value)) {
    return value.map((item, index) => (
      <View key={`${path}-${index}`} style={depth > 0 ? styles.nested : null}>
        {typeof item === 'object' && item !== null && (
          <Text style={styles.groupLabel}>{t('common.itemLabel')} {index + 1}</Text>
        )}
        <NumerologyDataRows value={item} depth={depth + 1} path={`${path}-${index}`} />
      </View>
    ));
  }

  if (typeof value === 'object') {
    return Object.entries(value).map(([key, child]) => {
      if (
        child === null ||
        child === undefined ||
        child === '' ||
        (Array.isArray(child) && child.length === 0) ||
        (typeof child === 'object' && !Array.isArray(child) && Object.keys(child).length === 0)
      ) {
        return null;
      }

      if (typeof child === 'object') {
        return (
          <View key={`${path}-${key}`} style={depth > 0 ? styles.nested : null}>
            <Text style={styles.groupLabel}>{td(labelForKey(key))}</Text>
            <NumerologyDataRows value={child} depth={depth + 1} path={`${path}-${key}`} />
          </View>
        );
      }

      return (
        <View key={`${path}-${key}`} style={[styles.row, depth > 0 && styles.nested]}>
          <Text style={styles.label}>{td(labelForKey(key))}</Text>
          <Text style={styles.value}>{td(String(child))}</Text>
        </View>
      );
    });
  }

  return <Text style={styles.value}>{td(String(value))}</Text>;
};

export const NumerologyDataView = ({ data, emptyText }) => {
  const { t } = useTranslation();
  const resolvedEmpty = emptyText ?? t('common.noDataFound');
  return (
  <View style={styles.panel}>
    <View style={styles.container}>
      {data !== null && data !== undefined &&
      (typeof data !== 'object' || Object.keys(data).length > 0) ? (
        <NumerologyDataRows value={data} />
      ) : (
        <Text style={styles.empty}>{resolvedEmpty}</Text>
      )}
    </View>
  </View>
  );
};

const styles = StyleSheet.create({
  panel: {
    width: '100%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(149, 112, 52, 0.32)',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 8,
    shadowColor: '#35291A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 5,
    elevation: 3,
  },
  container: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 9,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(125, 99, 55, 0.22)',
  },
  nested: {
    marginLeft: 12,
  },
  groupLabel: {
    fontFamily: fontFamily.title,
    fontSize: rem(16),
    color: colors.primaryText,
    fontWeight: '700',
    paddingTop: 10,
    paddingBottom: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(125, 99, 55, 0.2)',
  },
  label: {
    flex: 1,
    fontFamily: fontFamily.body,
    fontSize: rem(14),
    fontWeight: '600',
    color: '#51412D',
  },
  value: {
    flex: 1,
    fontFamily: fontFamily.body,
    fontSize: rem(14),
    fontWeight: '500',
    color: colors.primaryText,
    textAlign: 'right',
  },
  empty: {
    fontFamily: fontFamily.body,
    fontSize: rem(13),
    color: '#51412D',
    textAlign: 'center',
    paddingVertical: 18,
  },
});

export default NumerologyDataView;
