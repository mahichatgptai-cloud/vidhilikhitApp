/**
 * VedicIcons - Self-contained icon components for Vidhilikhit UI
 * No external native icon dependencies required
 */

import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { fontFamily } from '../../theme/typography';
import colors from '../../theme/colors';

export const IconArrowLeft = ({ size = 22, color = colors.primaryText }) => (
  <Text style={{ fontSize: size, color, fontWeight: '700', lineHeight: size + 2 }}>←</Text>
);

export const IconArrowRight = ({ size = 20, color = colors.lightParchment }) => {
  const stroke = 2.2;
  const headSize = Math.round(size * 0.38);
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      {/* Horizontal shaft */}
      <View
        style={{
          width: Math.round(size * 0.62),
          height: stroke,
          backgroundColor: color,
          borderRadius: 1,
        }}
      />
      {/* Arrowhead */}
      <View
        style={{
          position: 'absolute',
          right: Math.round(size * 0.16),
          width: headSize,
          height: headSize,
          borderTopWidth: stroke,
          borderRightWidth: stroke,
          borderColor: color,
          transform: [{ rotate: '45deg' }],
        }}
      />
    </View>
  );
};

export const IconChevronRight = ({ size = 18, color = colors.antiqueGold, strokeWidth = 2.4 }) => {
  const armSize = Math.round(size * 0.44);
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: armSize,
          height: armSize,
          borderTopWidth: strokeWidth,
          borderRightWidth: strokeWidth,
          borderColor: color,
          transform: [{ rotate: '45deg' }],
          marginRight: 2,
        }}
      />
    </View>
  );
};

export const IconChevronDown = ({ size = 12, color = colors.secondaryText }) => (
  <Text style={{ fontSize: size, color, fontWeight: '700' }}>▼</Text>
);

export const IconUser = ({ size = 18, color = colors.mutedText }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View style={{ width: size * 0.44, height: size * 0.44, borderRadius: size * 0.22, borderWidth: 1.6, borderColor: color, marginBottom: 1 }} />
    <View style={{ width: size * 0.8, height: size * 0.38, borderTopLeftRadius: size * 0.4, borderTopRightRadius: size * 0.4, borderWidth: 1.6, borderBottomWidth: 0, borderColor: color }} />
  </View>
);

export const IconPhone = ({ size = 18, color = colors.mutedText }) => (
  <Text style={{ fontSize: size * 0.95, color }}>📞</Text>
);

export const IconMail = ({ size = 18, color = colors.mutedText }) => (
  <View style={{ width: size, height: size * 0.72, borderWidth: 1.6, borderColor: color, borderRadius: 3, justifyContent: 'center', alignItems: 'center' }}>
    <View style={{ width: '100%', height: 1, backgroundColor: color, transform: [{ rotate: '25deg' }], position: 'absolute' }} />
    <View style={{ width: '100%', height: 1, backgroundColor: color, transform: [{ rotate: '-25deg' }], position: 'absolute' }} />
  </View>
);

export const IconLock = ({ size = 18, color = colors.mutedText }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View style={{ width: size * 0.48, height: size * 0.36, borderTopLeftRadius: size * 0.24, borderTopRightRadius: size * 0.24, borderWidth: 1.6, borderBottomWidth: 0, borderColor: color }} />
    <View style={{ width: size * 0.76, height: size * 0.52, borderRadius: 3, borderWidth: 1.6, borderColor: color, backgroundColor: 'transparent', justifyContent: 'center', alignItems: 'center' }}>
      <View style={{ width: 3, height: 4, backgroundColor: color, borderRadius: 1.5 }} />
    </View>
  </View>
);

export const IconEye = ({ size = 18, color = colors.mutedText, crossed = false }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View style={{ width: size * 0.9, height: size * 0.52, borderRadius: size * 0.26, borderWidth: 1.6, borderColor: color, justifyContent: 'center', alignItems: 'center' }}>
      <View style={{ width: size * 0.28, height: size * 0.28, borderRadius: size * 0.14, backgroundColor: color }} />
    </View>
    {crossed && <View style={{ position: 'absolute', width: size * 0.95, height: 1.6, backgroundColor: color, transform: [{ rotate: '-45deg' }] }} />}
  </View>
);

export const IconCalendar = ({ size = 18, color = colors.mutedText }) => (
  <View style={{ width: size, height: size, borderWidth: 1.6, borderColor: color, borderRadius: 4, padding: 2 }}>
    <View style={{ width: '100%', height: 3, backgroundColor: color, borderRadius: 1, marginBottom: 2 }} />
    <View style={{ flexDirection: 'row', justifyContent: 'space-around', flexWrap: 'wrap' }}>
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <View key={i} style={{ width: 2.2, height: 2.2, backgroundColor: color, borderRadius: 1, margin: 1 }} />
      ))}
    </View>
  </View>
);

export const IconClock = ({ size = 18, color = colors.mutedText }) => (
  <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 1.6, borderColor: color, justifyContent: 'center', alignItems: 'center' }}>
    <View style={{ position: 'absolute', width: 1.6, height: size * 0.32, backgroundColor: color, top: size * 0.18 }} />
    <View style={{ position: 'absolute', width: size * 0.26, height: 1.6, backgroundColor: color, right: size * 0.22 }} />
  </View>
);

export const IconLocation = ({ size = 18, color = colors.mutedText }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View style={{ width: size * 0.65, height: size * 0.65, borderRadius: size * 0.33, borderWidth: 1.6, borderColor: color, justifyContent: 'center', alignItems: 'center' }}>
      <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: color }} />
    </View>
    <View style={{ width: 0, height: 0, borderLeftWidth: 3, borderRightWidth: 3, borderTopWidth: 5, borderStyle: 'solid', backgroundColor: 'transparent', borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: color, marginTop: -1 }} />
  </View>
);

export const IconSearch = ({ size = 18, color = colors.mutedText }) => (
  <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
    <View style={{ width: size * 0.64, height: size * 0.64, borderRadius: size * 0.32, borderWidth: 1.6, borderColor: color }} />
    <View style={{ position: 'absolute', width: 1.6, height: size * 0.36, backgroundColor: color, transform: [{ rotate: '-45deg' }], bottom: 1, right: 2 }} />
  </View>
);

export const IconInfo = ({ size = 18, color = colors.mutedText }) => (
  <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 1.6, borderColor: color, justifyContent: 'center', alignItems: 'center' }}>
    <Text style={{ fontSize: size * 0.62, color, fontWeight: '700', fontFamily: fontFamily.bold }}>i</Text>
  </View>
);

export const IconTrend = ({ size = 24, color = colors.goldLight }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <Text style={{ fontSize: size * 0.85, color, fontWeight: '900' }}>📈</Text>
  </View>
);

export const IconHeart = ({ size = 22, color = colors.secondaryText, filled = false }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <Text style={{ fontSize: size * 0.95, color, fontWeight: '700', lineHeight: size + 2 }}>
      {filled ? '♥' : '♡'}
    </Text>
  </View>
);

export const IconBriefcase = ({ size = 28 }) => {
  const w = size;
  const h = size * 0.74;
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      {/* Top Handle */}
      <View
        style={{
          width: w * 0.38,
          height: h * 0.32,
          borderTopLeftRadius: 3,
          borderTopRightRadius: 3,
          borderWidth: 1.8,
          borderBottomWidth: 0,
          borderColor: colors.goldDark,
          marginBottom: -1,
        }}
      />
      {/* Bag Body */}
      <View
        style={{
          width: w * 0.94,
          height: h * 0.82,
          backgroundColor: colors.antiqueGold,
          borderRadius: 4,
          borderWidth: 1.5,
          borderColor: colors.goldDark,
          overflow: 'hidden',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        {/* Top flap line */}
        <View
          style={{
            position: 'absolute',
            top: h * 0.35,
            left: 0,
            right: 0,
            height: 1.2,
            backgroundColor: colors.goldDark,
          }}
        />
        {/* Vertical Straps */}
        <View
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: w * 0.22,
            width: 2,
            backgroundColor: colors.goldDark,
          }}
        />
        <View
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            right: w * 0.22,
            width: 2,
            backgroundColor: colors.goldDark,
          }}
        />
        {/* Golden Clasp */}
        <View
          style={{
            position: 'absolute',
            top: h * 0.28,
            width: 5.5,
            height: 5,
            backgroundColor: colors.goldLight,
            borderRadius: 1,
            borderWidth: 1,
            borderColor: colors.goldDark,
          }}
        />
      </View>
    </View>
  );
};

export const IconLotus = ({ size = 24, color = colors.goldLight }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <Text style={{ fontSize: size * 0.85, color }}>🪷</Text>
  </View>
);

export const IconMale = ({ size = 28, color = colors.goldLight }) => {
  const circleSize = Math.round(size * 0.54);
  const stroke = Math.max(1.8, Math.round(size * 0.075));
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      {/* Circle at bottom left */}
      <View
        style={{
          width: circleSize,
          height: circleSize,
          borderRadius: circleSize / 2,
          borderWidth: stroke,
          borderColor: color,
          position: 'absolute',
          bottom: 2,
          left: 2,
        }}
      />
      {/* Arrow stem pointing up-right */}
      <View
        style={{
          position: 'absolute',
          width: Math.round(size * 0.42),
          height: stroke,
          backgroundColor: color,
          top: Math.round(size * 0.3),
          right: Math.round(size * 0.16),
          transform: [{ rotate: '-45deg' }],
        }}
      />
      {/* Arrow head top horizontal wing */}
      <View
        style={{
          position: 'absolute',
          width: Math.round(size * 0.28),
          height: stroke,
          backgroundColor: color,
          top: 2,
          right: 2,
        }}
      />
      {/* Arrow head right vertical wing */}
      <View
        style={{
          position: 'absolute',
          width: stroke,
          height: Math.round(size * 0.28),
          backgroundColor: color,
          top: 2,
          right: 2,
        }}
      />
    </View>
  );
};

export const IconFemale = ({ size = 28, color = colors.primaryText }) => {
  const circleSize = Math.round(size * 0.56);
  const stroke = Math.max(1.8, Math.round(size * 0.075));
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      {/* Circle at top */}
      <View
        style={{
          width: circleSize,
          height: circleSize,
          borderRadius: circleSize / 2,
          borderWidth: stroke,
          borderColor: color,
          position: 'absolute',
          top: 2,
        }}
      />
      {/* Vertical cross stem */}
      <View
        style={{
          width: stroke,
          height: Math.round(size * 0.36),
          backgroundColor: color,
          position: 'absolute',
          bottom: 2,
        }}
      />
      {/* Horizontal cross bar */}
      <View
        style={{
          position: 'absolute',
          bottom: Math.round(size * 0.12),
          width: Math.round(size * 0.36),
          height: stroke,
          backgroundColor: color,
        }}
      />
    </View>
  );
};

export const IconOther = ({ size = 28, color = colors.primaryText }) => {
  const stroke = Math.max(1.6, Math.round(size * 0.065));
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      {/* Front Person Silhouette */}
      <View
        style={{
          position: 'absolute',
          bottom: 2,
          left: Math.round(size * 0.12),
          alignItems: 'center',
          zIndex: 2,
        }}
      >
        <View
          style={{
            width: Math.round(size * 0.32),
            height: Math.round(size * 0.32),
            borderRadius: Math.round(size * 0.16),
            borderWidth: stroke,
            borderColor: color,
            marginBottom: 1,
            backgroundColor: 'transparent',
          }}
        />
        <View
          style={{
            width: Math.round(size * 0.52),
            height: Math.round(size * 0.28),
            borderTopLeftRadius: Math.round(size * 0.26),
            borderTopRightRadius: Math.round(size * 0.26),
            borderWidth: stroke,
            borderBottomWidth: 0,
            borderColor: color,
            backgroundColor: 'transparent',
          }}
        />
      </View>
      {/* Secondary Person Silhouette Behind to Right */}
      <View
        style={{
          position: 'absolute',
          top: Math.round(size * 0.14),
          right: Math.round(size * 0.1),
          alignItems: 'center',
          opacity: 0.9,
        }}
      >
        <View
          style={{
            width: Math.round(size * 0.26),
            height: Math.round(size * 0.26),
            borderRadius: Math.round(size * 0.13),
            borderWidth: stroke,
            borderColor: color,
            marginBottom: 1,
          }}
        />
        <View
          style={{
            width: Math.round(size * 0.38),
            height: Math.round(size * 0.22),
            borderTopLeftRadius: Math.round(size * 0.19),
            borderTopRightRadius: Math.round(size * 0.19),
            borderWidth: stroke,
            borderBottomWidth: 0,
            borderColor: color,
          }}
        />
      </View>
    </View>
  );
};

export const IconTarget = ({ size = 26, color = colors.primaryText }) => {
  const stroke = Math.max(1.8, Math.round(size * 0.075));
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      {/* Outer circle */}
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: stroke,
          borderColor: color,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        {/* Inner circle */}
        <View
          style={{
            width: Math.round(size * 0.52),
            height: Math.round(size * 0.52),
            borderRadius: Math.round(size * 0.26),
            borderWidth: stroke,
            borderColor: color,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          {/* Center dot */}
          <View
            style={{
              width: Math.round(size * 0.2),
              height: Math.round(size * 0.2),
              borderRadius: Math.round(size * 0.1),
              backgroundColor: color,
            }}
          />
        </View>
      </View>
      {/* Crosshairs: top, bottom, left, right */}
      <View
        style={{
          position: 'absolute',
          width: stroke,
          height: Math.round(size * 0.26),
          backgroundColor: color,
          top: 0,
        }}
      />
      <View
        style={{
          position: 'absolute',
          width: stroke,
          height: Math.round(size * 0.26),
          backgroundColor: color,
          bottom: 0,
        }}
      />
      <View
        style={{
          position: 'absolute',
          width: Math.round(size * 0.26),
          height: stroke,
          backgroundColor: color,
          left: 0,
        }}
      />
      <View
        style={{
          position: 'absolute',
          width: Math.round(size * 0.26),
          height: stroke,
          backgroundColor: color,
          right: 0,
        }}
      />
    </View>
  );
};

export const IconQuestionCircle = ({ size = 26, color = colors.primaryText }) => {
  const stroke = Math.max(1.8, Math.round(size * 0.075));
  return (
    <View
      style={[
        styles.center,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: stroke,
          borderColor: color,
        },
      ]}
    >
      <Text
        style={{
          fontSize: Math.round(size * 0.65),
          color,
          fontWeight: '700',
          fontFamily: fontFamily.bold,
          marginTop: -2,
        }}
      >
        ?
      </Text>
    </View>
  );
};

export const IconGlobe = ({ size = 20, color = colors.primaryText }) => {
  const stroke = Math.max(1.5, Math.round(size * 0.08));
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      {/* Outer circle */}
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: stroke,
          borderColor: color,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        {/* Equator horizontal line */}
        <View
          style={{
            position: 'absolute',
            width: size,
            height: stroke,
            backgroundColor: color,
          }}
        />
        {/* Prime meridian ellipse */}
        <View
          style={{
            width: Math.round(size * 0.54),
            height: size,
            borderRadius: Math.round(size * 0.27),
            borderWidth: stroke,
            borderColor: color,
          }}
        />
      </View>
    </View>
  );
};

export const IconPencil = ({ size = 14, color = colors.primaryText }) => (
  <Text style={{ fontSize: size, color, fontWeight: '700' }}>✎</Text>
);

export const IconCloseCircle = ({ size = 18, color = colors.mutedText }) => (
  <View
    style={[
      styles.center,
      {
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 1.5,
        borderColor: color,
      },
    ]}
  >
    <Text style={{ fontSize: size * 0.65, color, fontWeight: '700', marginTop: -1 }}>×</Text>
  </View>
);

export const IconRedPin = ({ size = 32 }) => (
  <View style={[styles.center, { width: size, height: size * 1.25 }]}>
    {/* Drop shadow */}
    <View
      style={{
        position: 'absolute',
        bottom: 0,
        width: size * 0.45,
        height: size * 0.18,
        borderRadius: size * 0.1,
        backgroundColor: 'rgba(0, 0, 0, 0.22)',
      }}
    />
    {/* Pin Head */}
    <View
      style={{
        width: size * 0.72,
        height: size * 0.72,
        borderRadius: (size * 0.72) / 2,
        backgroundColor: colors.relationship,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: colors.relationship,
        shadowColor: colors.primaryText,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
        elevation: 4,
      }}
    >
      {/* White center dot */}
      <View
        style={{
          width: size * 0.26,
          height: size * 0.26,
          borderRadius: (size * 0.26) / 2,
          backgroundColor: colors.white,
        }}
      />
    </View>
    {/* Pin Point */}
    <View
      style={{
        width: 0,
        height: 0,
        borderLeftWidth: size * 0.18,
        borderRightWidth: size * 0.18,
        borderTopWidth: size * 0.32,
        borderStyle: 'solid',
        borderLeftColor: 'transparent',
        borderRightColor: 'transparent',
        borderTopColor: colors.relationship,
        marginTop: -2,
      }}
    />
  </View>
);

export const IconBell = ({ size = 22, color = colors.primaryText, hasBadge = true }) => {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      {/* Top hanger loop */}
      <View
        style={{
          width: size * 0.22,
          height: size * 0.2,
          borderRadius: size * 0.11,
          borderWidth: 1.6,
          borderColor: color,
          marginBottom: -1,
        }}
      />
      {/* Bell body */}
      <View
        style={{
          width: size * 0.65,
          height: size * 0.52,
          borderTopLeftRadius: size * 0.32,
          borderTopRightRadius: size * 0.32,
          borderWidth: 1.8,
          borderBottomWidth: 0,
          borderColor: color,
        }}
      />
      {/* Bell rim */}
      <View
        style={{
          width: size * 0.8,
          height: 2,
          backgroundColor: color,
          borderRadius: 1,
        }}
      />
      {/* Clapper */}
      <View
        style={{
          width: size * 0.22,
          height: size * 0.14,
          borderRadius: size * 0.11,
          backgroundColor: color,
          marginTop: 1,
        }}
      />
      {/* Notification Red Dot */}
      {hasBadge && (
        <View
          style={{
            position: 'absolute',
            top: 1,
            right: 1,
            width: size * 0.35,
            height: size * 0.35,
            borderRadius: (size * 0.35) / 2,
            backgroundColor: colors.relationship,
            borderWidth: 1.2,
            borderColor: colors.lightParchment,
          }}
        />
      )}
    </View>
  );
};

export const IconChakra = ({ size = 32, color = colors.antiqueGold }) => {
  const stroke = Math.max(1.6, Math.round(size * 0.06));
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      {/* Outer ring */}
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: stroke,
          borderColor: color,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        {/* Inner circle */}
        <View
          style={{
            width: size * 0.38,
            height: size * 0.38,
            borderRadius: (size * 0.38) / 2,
            borderWidth: stroke,
            borderColor: color,
          }}
        />
        {/* Vertical spoke */}
        <View style={{ position: 'absolute', width: stroke, height: size, backgroundColor: color }} />
        {/* Horizontal spoke */}
        <View style={{ position: 'absolute', width: size, height: stroke, backgroundColor: color }} />
        {/* Diagonal 45 spoke */}
        <View style={{ position: 'absolute', width: stroke, height: size * 0.9, backgroundColor: color, transform: [{ rotate: '45deg' }] }} />
        {/* Diagonal -45 spoke */}
        <View style={{ position: 'absolute', width: stroke, height: size * 0.9, backgroundColor: color, transform: [{ rotate: '-45deg' }] }} />
      </View>
    </View>
  );
};

export const IconSunSurya = ({ size = 44, color = colors.goldLight }) => {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      {/* 8 Diamond/Ray facets behind */}
      {[0, 45, 90, 135].map((deg) => (
        <View
          key={deg}
          style={{
            position: 'absolute',
            width: size * 0.88,
            height: size * 0.88,
            borderRadius: 6,
            backgroundColor: 'rgba(229, 184, 105, 0.28)',
            transform: [{ rotate: `${deg}deg` }],
          }}
        />
      ))}
      {/* Outer Ray Star */}
      <View
        style={{
          width: size * 0.72,
          height: size * 0.72,
          borderRadius: (size * 0.72) / 2,
          backgroundColor: color,
          justifyContent: 'center',
          alignItems: 'center',
          shadowColor: colors.goldLight,
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.5,
          shadowRadius: 4,
          elevation: 4,
        }}
      >
        {/* Sun Face Center */}
        <View
          style={{
            width: size * 0.52,
            height: size * 0.52,
            borderRadius: (size * 0.52) / 2,
            backgroundColor: colors.lightParchment,
            borderWidth: 1.2,
            borderColor: colors.goldDark,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          {/* Eyes */}
          <View style={{ flexDirection: 'row', gap: 6, marginBottom: 2 }}>
            <View style={{ width: 3, height: 2.2, borderRadius: 1.5, backgroundColor: colors.secondaryText }} />
            <View style={{ width: 3, height: 2.2, borderRadius: 1.5, backgroundColor: colors.secondaryText }} />
          </View>
          {/* Smile */}
          <View
            style={{
              width: 6,
              height: 3,
              borderBottomLeftRadius: 3,
              borderBottomRightRadius: 3,
              borderWidth: 1,
              borderTopWidth: 0,
              borderColor: colors.secondaryText,
            }}
          />
        </View>
      </View>
    </View>
  );
};

export const IconMatchRings = ({ size = 36, color = colors.antiqueGold }) => {
  const ringSize = Math.round(size * 0.44);
  const stroke = Math.max(2, Math.round(size * 0.065));
  return (
    <View
      style={{
        width: size,
        height: size,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'visible',
      }}
    >
      {/* Left Ring (Venus / Union) */}
      <View
        style={{
          position: 'absolute',
          left: Math.round(size * 0.08),
          bottom: Math.round(size * 0.12),
          width: ringSize,
          height: ringSize,
          borderRadius: ringSize / 2,
          borderWidth: stroke,
          borderColor: color,
        }}
      />
      {/* Venus cross stem */}
      <View
        style={{
          position: 'absolute',
          left: Math.round(size * 0.08 + ringSize / 2 - stroke / 2),
          bottom: 1,
          width: stroke,
          height: Math.round(size * 0.12),
          backgroundColor: color,
        }}
      />
      {/* Venus cross bar */}
      <View
        style={{
          position: 'absolute',
          left: Math.round(size * 0.08 + ringSize / 2 - size * 0.08),
          bottom: Math.round(size * 0.05),
          width: Math.round(size * 0.16),
          height: stroke,
          backgroundColor: color,
        }}
      />

      {/* Right Ring (Mars / Vitality) */}
      <View
        style={{
          position: 'absolute',
          right: Math.round(size * 0.12),
          top: Math.round(size * 0.14),
          width: ringSize,
          height: ringSize,
          borderRadius: ringSize / 2,
          borderWidth: stroke,
          borderColor: color,
        }}
      />
      {/* Mars diagonal arrow stem */}
      <View
        style={{
          position: 'absolute',
          top: Math.round(size * 0.10),
          right: Math.round(size * 0.08),
          width: Math.round(size * 0.22),
          height: stroke,
          backgroundColor: color,
          transform: [{ rotate: '-45deg' }],
        }}
      />
      {/* Arrowhead top bar */}
      <View
        style={{
          position: 'absolute',
          top: Math.round(size * 0.03),
          right: Math.round(size * 0.03),
          width: Math.round(size * 0.16),
          height: stroke,
          backgroundColor: color,
        }}
      />
      {/* Arrowhead right bar */}
      <View
        style={{
          position: 'absolute',
          top: Math.round(size * 0.03),
          right: Math.round(size * 0.03),
          width: stroke,
          height: Math.round(size * 0.16),
          backgroundColor: color,
        }}
      />
    </View>
  );
};

export const IconOpenBook = ({ size = 34, color = colors.antiqueGold }) => {
  return (
    <View style={[styles.center, { width: size, height: size * 0.78 }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {/* Left Page */}
        <View
          style={{
            width: size * 0.44,
            height: size * 0.62,
            borderWidth: 2,
            borderColor: color,
            borderTopLeftRadius: 6,
            borderBottomLeftRadius: 3,
            backgroundColor: 'rgba(255, 245, 220, 0.6)',
            padding: 3,
            gap: 2,
          }}
        >
          <View style={{ width: '80%', height: 1.5, backgroundColor: color }} />
          <View style={{ width: '60%', height: 1.5, backgroundColor: color }} />
          <View style={{ width: '70%', height: 1.5, backgroundColor: color }} />
        </View>
        {/* Spine */}
        <View style={{ width: 2, height: size * 0.62, backgroundColor: color }} />
        {/* Right Page */}
        <View
          style={{
            width: size * 0.44,
            height: size * 0.62,
            borderWidth: 2,
            borderColor: color,
            borderTopRightRadius: 6,
            borderBottomRightRadius: 3,
            backgroundColor: 'rgba(255, 245, 220, 0.6)',
            padding: 3,
            gap: 2,
          }}
        >
          <View style={{ width: '80%', height: 1.5, backgroundColor: color }} />
          <View style={{ width: '60%', height: 1.5, backgroundColor: color }} />
          <View style={{ width: '70%', height: 1.5, backgroundColor: color }} />
        </View>
      </View>
    </View>
  );
};

export const IconLotusGold = ({ size = 38, color = colors.antiqueGold }) => {
  return (
    <View style={[styles.center, { width: size, height: size * 0.75 }]}>
      {/* Center Petal */}
      <View
        style={{
          position: 'absolute',
          top: 0,
          width: size * 0.28,
          height: size * 0.68,
          borderRadius: size * 0.14,
          borderWidth: 2,
          borderColor: color,
          backgroundColor: 'rgba(240, 215, 160, 0.35)',
        }}
      />
      {/* Left Petal */}
      <View
        style={{
          position: 'absolute',
          left: size * 0.12,
          top: size * 0.1,
          width: size * 0.26,
          height: size * 0.58,
          borderRadius: size * 0.13,
          borderWidth: 1.8,
          borderColor: color,
          transform: [{ rotate: '-32deg' }],
          backgroundColor: 'rgba(240, 215, 160, 0.25)',
        }}
      />
      {/* Right Petal */}
      <View
        style={{
          position: 'absolute',
          right: size * 0.12,
          top: size * 0.1,
          width: size * 0.26,
          height: size * 0.58,
          borderRadius: size * 0.13,
          borderWidth: 1.8,
          borderColor: color,
          transform: [{ rotate: '32deg' }],
          backgroundColor: 'rgba(240, 215, 160, 0.25)',
        }}
      />
      {/* Base Calyx */}
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          width: size * 0.64,
          height: size * 0.22,
          borderBottomLeftRadius: size * 0.32,
          borderBottomRightRadius: size * 0.32,
          borderWidth: 1.8,
          borderColor: color,
          backgroundColor: color,
        }}
      />
    </View>
  );
};

export const IconHomeFilled = ({ size = 22, color = colors.primaryTeal }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    {/* Roof triangle */}
    <View
      style={{
        width: 0,
        height: 0,
        borderLeftWidth: size * 0.45,
        borderRightWidth: size * 0.45,
        borderBottomWidth: size * 0.38,
        borderStyle: 'solid',
        borderLeftColor: 'transparent',
        borderRightColor: 'transparent',
        borderBottomColor: color,
      }}
    />
    {/* House body */}
    <View
      style={{
        width: size * 0.68,
        height: size * 0.45,
        backgroundColor: color,
        borderBottomLeftRadius: 2,
        borderBottomRightRadius: 2,
        marginTop: -1,
      }}
    />
  </View>
);

export const IconBotTab = ({ size = 22, color = colors.secondaryText }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View
      style={{
        width: size * 0.72,
        height: size * 0.68,
        borderRadius: (size * 0.72) / 2,
        borderWidth: 1.8,
        borderColor: color,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <View style={{ flexDirection: 'row', gap: 4, marginBottom: 1 }}>
        <View style={{ width: 2.2, height: 2.2, borderRadius: 1.1, backgroundColor: color }} />
        <View style={{ width: 2.2, height: 2.2, borderRadius: 1.1, backgroundColor: color }} />
      </View>
      <View style={{ width: 5, height: 2, borderBottomLeftRadius: 2, borderBottomRightRadius: 2, borderWidth: 1, borderTopWidth: 0, borderColor: color }} />
    </View>
    <View style={{ position: 'absolute', top: 1, width: 2, height: 3, backgroundColor: color }} />
  </View>
);

export const IconNumerologyTab = ({ size = 22, color = colors.secondaryText }) => (
  <View
    style={[
      styles.center,
      {
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 1.7,
        borderColor: color,
      },
    ]}
  >
    <Text
      style={{
        fontSize: size * 0.56,
        fontWeight: '700',
        fontFamily: fontFamily.title,
        color,
        includeFontPadding: false,
        lineHeight: size * 0.68,
      }}
    >
      7
    </Text>
  </View>
);

export const IconMenuTab = ({ size = 22, color = colors.secondaryText }) => (
  <View style={[styles.center, { width: size, height: size, gap: 3.5 }]}>
    <View style={{ width: size * 0.72, height: 2, borderRadius: 1, backgroundColor: color }} />
    <View style={{ width: size * 0.72, height: 2, borderRadius: 1, backgroundColor: color }} />
    <View style={{ width: size * 0.72, height: 2, borderRadius: 1, backgroundColor: color }} />
  </View>
);

export const IconGoogle = ({ size = 18 }) => (
  <Text style={{ fontSize: size, fontWeight: '700', color: colors.relationship }}>G</Text>
);

export const IconApple = ({ size = 18, color = colors.primaryText, style }) => {
  if (Platform.OS === 'ios') {
    return (
      <View style={[styles.center, { width: size, height: size }, style]}>
        <Text
          style={{
            fontSize: Math.round(size * 1.15),
            color,
            includeFontPadding: false,
          }}
        >
          {'\uF8FF'}
        </Text>
      </View>
    );
  }

  const leafW = Math.max(3, Math.round(size * 0.2));
  const leafH = Math.max(4, Math.round(size * 0.3));
  const bodyW = Math.max(5, Math.round(size * 0.38));
  const bodyH = Math.max(8, Math.round(size * 0.62));
  const radius = Math.round(bodyW * 0.55);

  return (
    <View style={[styles.center, { width: size, height: size }, style]}>
      {/* Leaf */}
      <View
        style={{
          position: 'absolute',
          top: 0,
          right: Math.round(size * 0.32),
          width: leafW,
          height: leafH,
          borderTopRightRadius: leafW,
          borderBottomLeftRadius: leafW,
          backgroundColor: color,
          transform: [{ rotate: '30deg' }],
        }}
      />
      {/* Apple body */}
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            width: bodyW,
            height: bodyH,
            borderRadius: radius,
            borderBottomLeftRadius: Math.round(radius * 1.2),
            backgroundColor: color,
            marginRight: -Math.round(size * 0.08),
          }}
        />
        <View
          style={{
            width: bodyW,
            height: bodyH,
            borderRadius: radius,
            borderBottomRightRadius: Math.round(radius * 1.2),
            backgroundColor: color,
            marginLeft: -Math.round(size * 0.08),
          }}
        />
      </View>
    </View>
  );
};

export const IconZodiacAries = ({ size = 24, color = colors.antiqueGold }) => {
  const stroke = 2.2;
  const loopW = Math.round(size * 0.46);
  const loopH = Math.round(size * 0.62);
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center' }}>
        {/* Left horn */}
        <View
          style={{
            width: loopW,
            height: loopH,
            borderTopLeftRadius: loopW,
            borderTopRightRadius: loopW * 0.4,
            borderBottomLeftRadius: loopW * 0.8,
            borderWidth: stroke,
            borderBottomWidth: 0,
            borderRightWidth: 0,
            borderColor: color,
            marginRight: -1,
            transform: [{ rotate: '-12deg' }],
          }}
        />
        {/* Right horn */}
        <View
          style={{
            width: loopW,
            height: loopH,
            borderTopRightRadius: loopW,
            borderTopLeftRadius: loopW * 0.4,
            borderBottomRightRadius: loopW * 0.8,
            borderWidth: stroke,
            borderBottomWidth: 0,
            borderLeftWidth: 0,
            borderColor: color,
            marginLeft: -1,
            transform: [{ rotate: '12deg' }],
          }}
        />
      </View>
      {/* Center downward stem */}
      <View
        style={{
          position: 'absolute',
          bottom: 1,
          width: stroke,
          height: Math.round(size * 0.44),
          backgroundColor: color,
          borderRadius: stroke / 2,
        }}
      />
    </View>
  );
};

export const IconZodiacTaurus = ({ size = 24, color = colors.antiqueGold }) => {
  const stroke = 2.2;
  const circleSize = Math.round(size * 0.52);
  const hornsW = Math.round(size * 0.68);
  const hornsH = Math.round(size * 0.38);
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      {/* Top horns */}
      <View
        style={{
          width: hornsW,
          height: hornsH,
          borderBottomLeftRadius: hornsW * 0.5,
          borderBottomRightRadius: hornsW * 0.5,
          borderWidth: stroke,
          borderTopWidth: 0,
          borderColor: color,
          marginBottom: -2,
        }}
      />
      {/* Lower Circle */}
      <View
        style={{
          width: circleSize,
          height: circleSize,
          borderRadius: circleSize / 2,
          borderWidth: stroke,
          borderColor: color,
        }}
      />
    </View>
  );
};

export const IconStarSparkle = ({ size = 24, color = colors.antiqueGold }) => {
  const stroke = 1.8;
  const rayLen = Math.round(size * 0.46);
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      {/* Vertical ray */}
      <View
        style={{
          position: 'absolute',
          width: stroke,
          height: size * 0.9,
          backgroundColor: color,
          borderRadius: 1,
        }}
      />
      {/* Horizontal ray */}
      <View
        style={{
          position: 'absolute',
          width: size * 0.9,
          height: stroke,
          backgroundColor: color,
          borderRadius: 1,
        }}
      />
      {/* Central diamond */}
      <View
        style={{
          width: Math.round(size * 0.34),
          height: Math.round(size * 0.34),
          borderWidth: stroke,
          borderColor: color,
          backgroundColor: 'transparent',
          transform: [{ rotate: '45deg' }],
        }}
      />
      {/* Inner sparkle dot */}
      <View
        style={{
          position: 'absolute',
          width: 2.5,
          height: 2.5,
          borderRadius: 1.25,
          backgroundColor: color,
        }}
      />
    </View>
  );
};

export const IconShare = ({ size = 20, color = colors.primaryText }) => {
  const stroke = 1.8;
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      {/* Box container */}
      <View
        style={{
          width: size * 0.72,
          height: size * 0.52,
          borderWidth: stroke,
          borderTopWidth: 0,
          borderColor: color,
          borderRadius: 2.5,
          position: 'absolute',
          bottom: 2,
        }}
      />
      {/* Upward arrow shaft */}
      <View
        style={{
          width: stroke,
          height: size * 0.46,
          backgroundColor: color,
          position: 'absolute',
          top: 2,
        }}
      />
      {/* Arrowhead */}
      <View
        style={{
          position: 'absolute',
          top: 2,
          width: size * 0.28,
          height: size * 0.28,
          borderTopWidth: stroke,
          borderRightWidth: stroke,
          borderColor: color,
          transform: [{ rotate: '-45deg' }],
        }}
      />
    </View>
  );
};


export const IconDownload = ({ size = 20, color = colors.primaryText }) => {
  const stroke = 1.8;
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      {/* Bottom tray / bracket */}
      <View
        style={{
          width: size * 0.74,
          height: size * 0.32,
          borderWidth: stroke,
          borderTopWidth: 0,
          borderColor: color,
          borderRadius: 2,
          position: 'absolute',
          bottom: 2,
        }}
      />
      {/* Downward arrow shaft */}
      <View
        style={{
          width: stroke,
          height: size * 0.52,
          backgroundColor: color,
          position: 'absolute',
          top: 2,
        }}
      />
      {/* Arrowhead pointing down */}
      <View
        style={{
          position: 'absolute',
          bottom: size * 0.26,
          width: size * 0.3,
          height: size * 0.3,
          borderBottomWidth: stroke,
          borderRightWidth: stroke,
          borderColor: color,
          transform: [{ rotate: '45deg' }],
        }}
      />
    </View>
  );
};

export const IconFilePdf = ({ size = 20, color = colors.accentBurgundy }) => {
  return (
    <View
      style={[
        styles.center,
        {
          width: size * 0.88,
          height: size * 1.1,
          borderWidth: 1.6,
          borderColor: color,
          borderRadius: 3,
          backgroundColor: 'transparent',
          position: 'relative',
        },
      ]}
    >
      {/* Corner fold */}
      <View
        style={{
          position: 'absolute',
          top: -1,
          right: -1,
          width: size * 0.28,
          height: size * 0.28,
          borderBottomWidth: 1.4,
          borderLeftWidth: 1.4,
          borderColor: color,
          backgroundColor: colors.parchment,
        }}
      />
      {/* Red PDF badge */}
      <View
        style={{
          position: 'absolute',
          bottom: 2,
          backgroundColor: color,
          borderRadius: 2,
          paddingHorizontal: 2.5,
          paddingVertical: 0.5,
        }}
      >
        <Text style={{ fontSize: Math.max(7, size * 0.34), fontWeight: '800', color: '#FFF' }}>
          PDF
        </Text>
      </View>
    </View>
  );
};

export const IconLeaf = ({ size = 26, color = colors.success }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    {/* Central Stem */}
    <View style={{ width: 1.6, height: size * 0.82, backgroundColor: colors.mutedText, borderRadius: 1 }} />
    {/* Top Center Leaf */}
    <View
      style={{
        position: 'absolute',
        top: 2,
        width: size * 0.28,
        height: size * 0.36,
        borderTopLeftRadius: size * 0.28,
        borderBottomRightRadius: size * 0.28,
        backgroundColor: color,
      }}
    />
    {/* Left Leaf */}
    <View
      style={{
        position: 'absolute',
        top: size * 0.22,
        left: size * 0.08,
        width: size * 0.32,
        height: size * 0.28,
        borderTopLeftRadius: size * 0.3,
        borderBottomRightRadius: size * 0.3,
        backgroundColor: color,
        transform: [{ rotate: '-35deg' }],
      }}
    />
    {/* Right Leaf */}
    <View
      style={{
        position: 'absolute',
        top: size * 0.22,
        right: size * 0.08,
        width: size * 0.32,
        height: size * 0.28,
        borderTopRightRadius: size * 0.3,
        borderBottomLeftRadius: size * 0.3,
        backgroundColor: color,
        transform: [{ rotate: '35deg' }],
      }}
    />
  </View>
);

export const IconRubyHeart = ({ size = 28 }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <Text style={{ fontSize: size * 0.9, lineHeight: size + 2 }}>❤️</Text>
  </View>
);

export const IconSunFace = ({ size = 32, color = colors.antiqueGold }) => {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      {[0, 45, 90, 135].map((deg) => (
        <View
          key={deg}
          style={{
            position: 'absolute',
            width: size * 0.95,
            height: 2.4,
            backgroundColor: color,
            borderRadius: 1.2,
            transform: [{ rotate: `${deg}deg` }],
          }}
        />
      ))}
      {[22.5, 67.5, 112.5, 157.5].map((deg) => (
        <View
          key={deg}
          style={{
            position: 'absolute',
            width: size * 0.8,
            height: 1.8,
            backgroundColor: color,
            borderRadius: 1,
            transform: [{ rotate: `${deg}deg` }],
          }}
        />
      ))}
      <View
        style={{
          width: size * 0.6,
          height: size * 0.6,
          borderRadius: (size * 0.6) / 2,
          backgroundColor: colors.lightParchment,
          borderWidth: 1.6,
          borderColor: color,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <View style={{ flexDirection: 'row', gap: 3.5, marginBottom: 1 }}>
          <View style={{ width: 2.2, height: 2.2, borderRadius: 1.1, backgroundColor: colors.secondaryText }} />
          <View style={{ width: 2.2, height: 2.2, borderRadius: 1.1, backgroundColor: colors.secondaryText }} />
        </View>
        <View
          style={{
            width: 4.5,
            height: 2,
            borderBottomLeftRadius: 2,
            borderBottomRightRadius: 2,
            borderWidth: 1,
            borderTopWidth: 0,
            borderColor: colors.secondaryText,
          }}
        />
      </View>
    </View>
  );
};

export const IconMoonCrescent = ({ size = 30, color = colors.cosmicBlue }) => {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.82,
          height: size * 0.82,
          borderRadius: (size * 0.82) / 2,
          backgroundColor: color,
          overflow: 'hidden',
        }}
      >
        <View
          style={{
            position: 'absolute',
            top: -size * 0.08,
            left: size * 0.22,
            width: size * 0.76,
            height: size * 0.76,
            borderRadius: (size * 0.76) / 2,
            backgroundColor: colors.lightParchment,
          }}
        />
      </View>
    </View>
  );
};

export const IconGoldCoins = ({ size = 32 }) => {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          position: 'absolute',
          bottom: 2,
          right: 3,
          width: size * 0.58,
          height: size * 0.36,
          borderRadius: size * 0.18,
          backgroundColor: colors.antiqueGold,
          borderWidth: 1.5,
          borderColor: colors.goldDark,
        }}
      />
      <View
        style={{
          position: 'absolute',
          bottom: 4,
          left: 2,
          width: size * 0.58,
          height: size * 0.36,
          borderRadius: size * 0.18,
          backgroundColor: colors.goldLight,
          borderWidth: 1.5,
          borderColor: colors.goldDark,
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: 3,
          width: size * 0.62,
          height: size * 0.38,
          borderRadius: size * 0.19,
          backgroundColor: colors.goldLight,
          borderWidth: 1.5,
          borderColor: colors.antiqueGold,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <View
          style={{
            width: size * 0.36,
            height: size * 0.22,
            borderRadius: size * 0.11,
            borderWidth: 1,
            borderColor: colors.goldDark,
          }}
        />
      </View>
    </View>
  );
};

export const IconGemCitrine = ({ size = 28 }) => {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.74,
          height: size * 0.88,
          borderRadius: (size * 0.74) / 2,
          backgroundColor: colors.antiqueGold,
          borderWidth: 1.6,
          borderColor: colors.goldDark,
          overflow: 'hidden',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Inner facet */}
        <View
          style={{
            width: size * 0.44,
            height: size * 0.54,
            borderRadius: (size * 0.44) / 2,
            backgroundColor: colors.goldLight,
            borderWidth: 1,
            borderColor: colors.goldDark,
          }}
        />
        {/* Sparkle glint */}
        <View
          style={{
            position: 'absolute',
            top: 2,
            right: 4,
            width: 3.5,
            height: 3.5,
            borderRadius: 2,
            backgroundColor: colors.white,
            opacity: 0.9,
          }}
        />
      </View>
    </View>
  );
};

export const IconCompassRose = ({ size = 26, color = colors.antiqueGold }) => {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: size * 0.88,
          height: size * 0.88,
          borderRadius: (size * 0.88) / 2,
          borderWidth: 1.2,
          borderColor: color,
        }}
      />
      <View
        style={{
          position: 'absolute',
          width: 2.2,
          height: size * 0.78,
          backgroundColor: colors.relationship,
          borderRadius: 1.1,
        }}
      />
      <View
        style={{
          position: 'absolute',
          width: size * 0.78,
          height: 2.2,
          backgroundColor: color,
          borderRadius: 1.1,
        }}
      />
      <View
        style={{
          position: 'absolute',
          width: 5,
          height: 5,
          borderRadius: 2.5,
          backgroundColor: color,
        }}
      />
    </View>
  );
};

export const IconPaperclip = ({ size = 20, color = colors.secondaryText }) => {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <Text style={{ fontSize: size * 0.95, color }}>📎</Text>
    </View>
  );
};

export const IconSendPlane = ({ size = 20, color = colors.white }) => {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <Text style={{ fontSize: size * 0.99, color, transform: [{ rotate: '-25deg' }], marginTop: -4, marginLeft: -2 }}>
        ➤
      </Text>
    </View>
  );
};

export const IconCamera = ({ size = 16, color = colors.white }) => {
  const w = size;
  const h = size * 0.76;
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      {/* Top flash tab */}
      <View
        style={{
          width: w * 0.32,
          height: h * 0.22,
          backgroundColor: color,
          borderTopLeftRadius: 1.5,
          borderTopRightRadius: 1.5,
          marginBottom: -0.5,
        }}
      />
      {/* Camera body */}
      <View
        style={{
          width: w,
          height: h * 0.8,
          backgroundColor: color,
          borderRadius: 2.5,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        {/* Lens */}
        <View
          style={{
            width: h * 0.44,
            height: h * 0.44,
            borderRadius: (h * 0.44) / 2,
            borderWidth: 1.2,
            borderColor: colors.primaryTeal,
            backgroundColor: color,
          }}
        />
      </View>
    </View>
  );
};


export const IconPhoto = ({ size = 18, color = colors.antiqueGold }) => {
  const w = size;
  const h = size * 0.82;
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: w,
          height: h,
          borderWidth: 1.8,
          borderColor: color,
          borderRadius: 3,
          overflow: 'hidden',
          justifyContent: 'flex-end',
          paddingHorizontal: 2,
          paddingBottom: 2,
        }}
      >
        <View
          style={{
            position: 'absolute',
            top: 2.5,
            left: 3,
            width: size * 0.18,
            height: size * 0.18,
            borderRadius: size * 0.09,
            backgroundColor: color,
          }}
        />
        <View
          style={{
            width: '100%',
            height: h * 0.38,
            backgroundColor: color,
            opacity: 0.85,
            borderTopLeftRadius: 4,
            borderTopRightRadius: 2,
          }}
        />
      </View>
    </View>
  );
};

export const IconTrash = ({ size = 18, color = '#C0392B' }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <Text style={{ fontSize: size * 0.9, color, fontWeight: '700' }}>🗑</Text>
  </View>
);

export const IconPlus = ({ size = 18, color = colors.primaryText }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <Text style={{ fontSize: size, color, fontWeight: '700', marginTop: -2 }}>+</Text>
  </View>
);

export const IconCheck = ({ size = 18, color = colors.white }) => {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <Text style={{ fontSize: size * 0.82, color, fontWeight: '800' }}>✓</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default {
  IconArrowLeft,
  IconArrowRight,
  IconChevronRight,
  IconChevronDown,
  IconUser,
  IconPhone,
  IconMail,
  IconLock,
  IconEye,
  IconCalendar,
  IconClock,
  IconLocation,
  IconSearch,
  IconInfo,
  IconTrend,
  IconHeart,
  IconBriefcase,
  IconLotus,
  IconMale,
  IconFemale,
  IconOther,
  IconTarget,
  IconQuestionCircle,
  IconGlobe,
  IconPencil,
  IconCloseCircle,
  IconRedPin,
  IconBell,
  IconChakra,
  IconSunSurya,
  IconMatchRings,
  IconOpenBook,
  IconLotusGold,
  IconHomeFilled,
  IconBotTab,
  IconNumerologyTab,
  IconMenuTab,
  IconGoogle,
  IconApple,
  IconZodiacAries,
  IconZodiacTaurus,
  IconStarSparkle,
  IconShare,
  IconDownload,
  IconFilePdf,
  IconLeaf,
  IconRubyHeart,
  IconSunFace,
  IconMoonCrescent,
  IconGoldCoins,
  IconGemCitrine,
  IconCompassRose,
  IconPaperclip,
  IconSendPlane,
  IconCamera,
  IconCheck,
  IconTrash,
  IconPlus,
};
